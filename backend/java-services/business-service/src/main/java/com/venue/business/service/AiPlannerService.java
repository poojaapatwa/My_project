package com.venue.business.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiPlannerService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final VenueService venueService;
    private final ServiceProviderService serviceProviderService;

    public AiPlannerService(VenueService venueService, ServiceProviderService serviceProviderService) {
        this.venueService = venueService;
        this.serviceProviderService = serviceProviderService;
    }

    public Map<String, Object> createEventPlan(Map<String, Object> request) {
        List<Map<String, Object>> allVenues = venueService.getAllVenues();
        List<Map<String, Object>> allProviders = serviceProviderService.getAllServiceProviders();

        String cityReq = String.valueOf(request.getOrDefault("city", "")).trim();
        String guestsStr = String.valueOf(request.getOrDefault("guests", "0")).trim();
        String budgetStr = String.valueOf(request.getOrDefault("budget", "0")).trim();
        String servicesStr = String.valueOf(request.getOrDefault("services", "")).trim();

        int guests = parseOrDefaultInt(guestsStr, 200);
        double budget = parseOrDefaultDouble(budgetStr, 150000);

        List<Map<String, Object>> suggestedVenues = findMatchingVenues(allVenues, cityReq, guests, budget);
        List<Map<String, Object>> suggestedServices = findMatchingServices(allProviders, cityReq, servicesStr, budget);

        String prompt = buildPrompt(request, suggestedVenues, suggestedServices, allVenues, allProviders);

        Map<String, Object> result = new HashMap<>();
        try {
            Map<String, Object> payload = new HashMap<>();
            String model = System.getenv().getOrDefault("OLLAMA_MODEL", "llama3.2");
            String baseUrl = System.getenv().getOrDefault("OLLAMA_BASE_URL", "http://localhost:11434");

            payload.put("model", model);
            payload.put("prompt", prompt);
            payload.put("stream", false);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/generate"))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(4))
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                String output = root.path("response").asText();
                if (output != null && !output.isBlank()) {
                    result.put("source", "ollama-ai");
                    result.put("model", model);
                    result.put("plan", output);
                    result.put("suggestedVenues", suggestedVenues);
                    result.put("suggestedServices", suggestedServices);
                    return result;
                }
            }
        } catch (Exception ignored) {
            // Fall back to PickMyVenue Smart DB Engine
        }

        return fallbackPlan(request, suggestedVenues, suggestedServices, guests, budget);
    }

    private List<Map<String, Object>> findMatchingVenues(List<Map<String, Object>> venues, String cityReq, int guests, double budget) {
        if (venues == null || venues.isEmpty()) return Collections.emptyList();

        return venues.stream()
                .sorted((v1, v2) -> {
                    int score1 = calculateVenueScore(v1, cityReq, guests, budget);
                    int score2 = calculateVenueScore(v2, cityReq, guests, budget);
                    return Integer.compare(score2, score1);
                })
                .limit(4)
                .collect(Collectors.toList());
    }

    private int calculateVenueScore(Map<String, Object> venue, String cityReq, int guests, double budget) {
        int score = 0;
        String venueCity = String.valueOf(venue.getOrDefault("cityName", ""));
        if (!cityReq.isBlank() && venueCity.equalsIgnoreCase(cityReq)) {
            score += 50;
        } else if (!cityReq.isBlank() && venueCity.toLowerCase().contains(cityReq.toLowerCase())) {
            score += 30;
        }

        Integer capacity = venue.get("capacity") != null ? ((Number) venue.get("capacity")).intValue() : 0;
        if (capacity >= guests) {
            score += 30;
        } else if (capacity > 0 && capacity >= guests * 0.7) {
            score += 15;
        }

        Object priceObj = venue.get("priceperday");
        double price = priceObj != null ? ((Number) priceObj).doubleValue() : 0;
        if (price > 0 && price <= budget * 0.45) {
            score += 20;
        } else if (price > 0 && price <= budget * 0.6) {
            score += 10;
        }

        return score;
    }

    private List<Map<String, Object>> findMatchingServices(List<Map<String, Object>> providers, String cityReq, String servicesStr, double budget) {
        if (providers == null || providers.isEmpty()) return Collections.emptyList();

        return providers.stream()
                .sorted((p1, p2) -> {
                    int score1 = calculateServiceScore(p1, cityReq, servicesStr);
                    int score2 = calculateServiceScore(p2, cityReq, servicesStr);
                    return Integer.compare(score2, score1);
                })
                .limit(4)
                .collect(Collectors.toList());
    }

    private int calculateServiceScore(Map<String, Object> provider, String cityReq, String servicesStr) {
        int score = 0;
        String providerCity = String.valueOf(provider.getOrDefault("cityName", ""));
        if (!cityReq.isBlank() && providerCity.equalsIgnoreCase(cityReq)) {
            score += 40;
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> services = (List<Map<String, Object>>) provider.get("services");
        if (services != null && !services.isEmpty()) {
            score += 20;
            if (!servicesStr.isBlank()) {
                String reqLower = servicesStr.toLowerCase();
                for (Map<String, Object> s : services) {
                    String name = String.valueOf(s.getOrDefault("servicename", "")).toLowerCase();
                    if (!name.isBlank() && reqLower.contains(name.split(" ")[0])) {
                        score += 30;
                    }
                }
            }
        }
        return score;
    }

    private String buildPrompt(Map<String, Object> request, List<Map<String, Object>> topVenues, List<Map<String, Object>> topServices, List<Map<String, Object>> allVenues, List<Map<String, Object>> allProviders) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are PickMyVenue AI Event Architect. Analyze the user's event details and recommend specific venues and service providers from our database catalog.\n\n");

        sb.append("USER REQUEST DETAILS:\n");
        sb.append("- Event Type: ").append(request.getOrDefault("eventType", "Event")).append("\n");
        sb.append("- Target City: ").append(request.getOrDefault("city", "Any")).append("\n");
        sb.append("- Expected Guests: ").append(request.getOrDefault("guests", "200")).append("\n");
        sb.append("- Total Budget: Rs. ").append(request.getOrDefault("budget", "150000")).append("\n");
        sb.append("- Requested Services: ").append(request.getOrDefault("services", "Catering, Decor")).append("\n\n");

        sb.append("AVAILABLE VENUES IN DATABASE CATALOG:\n");
        for (Map<String, Object> v : topVenues) {
            sb.append("• [ID: ").append(v.get("venueid")).append("] ")
              .append(v.get("venuename")).append(" in ").append(v.get("cityName"))
              .append(" | Capacity: ").append(v.get("capacity")).append(" guests")
              .append(" | Price/Day: Rs. ").append(v.get("priceperday"))
              .append(" | Address: ").append(v.get("address")).append("\n");
        }

        sb.append("\nAVAILABLE SERVICE PROVIDERS IN DATABASE CATALOG:\n");
        for (Map<String, Object> p : topServices) {
            sb.append("• [ID: ").append(p.get("providerid")).append("] ")
              .append(p.get("providername")).append(" in ").append(p.get("cityName")).append("\n");
        }

        sb.append("\nTASK:\n");
        sb.append("1. Provide an executive summary & feasibility verdict.\n");
        sb.append("2. Recommend specific venues from the catalog above by name and explain why they fit the user budget & guest count.\n");
        sb.append("3. Recommend specific service providers from the catalog above.\n");
        sb.append("4. Provide a budget allocation table/breakdown and event checklist.\n");

        return sb.toString();
    }

    private Map<String, Object> fallbackPlan(Map<String, Object> request, List<Map<String, Object>> suggestedVenues, List<Map<String, Object>> suggestedServices, int guests, double budget) {
        String eventType = String.valueOf(request.getOrDefault("eventType", "Event"));
        String city = String.valueOf(request.getOrDefault("city", "Pune"));
        String servicesStr = String.valueOf(request.getOrDefault("services", "Catering, Decoration, Photography"));

        double venueBudget = Math.round(budget * 0.35);
        double cateringBudget = Math.round(budget * 0.30);
        double decorBudget = Math.round(budget * 0.15);
        double photoDjBudget = Math.round(budget * 0.12);
        double buffer = Math.round(budget * 0.08);

        StringBuilder sb = new StringBuilder();
        sb.append("=== AI EVENT MASTER PLAN: ").append(eventType.toUpperCase()).append(" IN ").append(city.toUpperCase()).append(" ===\n\n");

        sb.append("1. RECOMMENDED DATABASE VENUES:\n");
        if (suggestedVenues != null && !suggestedVenues.isEmpty()) {
            for (Map<String, Object> v : suggestedVenues) {
                sb.append("   • ").append(v.get("venuename")).append(" (City: ").append(v.get("cityName"))
                  .append(" | Capacity: ").append(v.get("capacity")).append(" guests | Price: Rs. ")
                  .append(v.get("priceperday")).append("/day)\n");
            }
        } else {
            sb.append("   • Target Capacity: ").append((int)(guests * 1.15)).append(" guests.\n");
            sb.append("   • Recommended Type: ").append(guests > 300 ? "Grand Palace / Lawn" : "Banquet Hall").append(" in ").append(city).append(".\n");
        }
        sb.append("\n");

        sb.append("2. BUDGET ALLOCATION BREAKDOWN (Total Budget: Rs. ").append((long)budget).append("):\n");
        sb.append("   • Venue & Stage Rental: Rs. ").append((long)venueBudget).append(" (35%)\n");
        sb.append("   • Catering & Dining (").append(guests).append(" guests): Rs. ").append((long)cateringBudget).append(" (~Rs. ").append((long)(cateringBudget / Math.max(1, guests))).append("/plate)\n");
        sb.append("   • Theme Decoration & Setup: Rs. ").append((long)decorBudget).append(" (15%)\n");
        sb.append("   • Photography, Videography & DJ: Rs. ").append((long)photoDjBudget).append(" (12%)\n");
        sb.append("   • Emergency Contingency Buffer: Rs. ").append((long)buffer).append(" (8%)\n\n");

        sb.append("3. RECOMMENDED SERVICE PROVIDERS FROM DATABASE:\n");
        if (suggestedServices != null && !suggestedServices.isEmpty()) {
            for (Map<String, Object> p : suggestedServices) {
                sb.append("   • ").append(p.get("providername")).append(" (Location: ").append(p.get("cityName")).append(")\n");
            }
        } else {
            sb.append("   • Requested Services: ").append(servicesStr).append("\n");
            sb.append("   • Book directly via PickMyVenue Service Provider Portal.\n");
        }
        sb.append("\n");

        sb.append("4. EVENT DAY CHECKLIST & TIMELINE:\n");
        sb.append("   [ ] Book selected venue & confirm slot deposit.\n");
        sb.append("   [ ] Finalize menu items & food tasting session with caterer 1 week prior.\n");
        sb.append("   [ ] Confirm stage lighting, backdrop theme & sound check 4 hours before event.\n");
        sb.append("   [ ] Verify emergency backup power / generator setup at venue.");

        Map<String, Object> result = new HashMap<>();
        result.put("source", "pickmyvenue-db-ai-engine");
        result.put("model", "pickmyvenue-smart-matcher");
        result.put("plan", sb.toString());
        result.put("suggestedVenues", suggestedVenues);
        result.put("suggestedServices", suggestedServices);
        return result;
    }

    private int parseOrDefaultInt(String str, int defaultVal) {
        try {
            return Integer.parseInt(str.replaceAll("[^0-9]", ""));
        } catch (Exception e) {
            return defaultVal;
        }
    }

    private double parseOrDefaultDouble(String str, double defaultVal) {
        try {
            return Double.parseDouble(str.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return defaultVal;
        }
    }
}

