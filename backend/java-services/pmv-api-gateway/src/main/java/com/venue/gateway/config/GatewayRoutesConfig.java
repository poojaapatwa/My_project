package com.venue.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayRoutesConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // Auth Service (Port 8081)
                .route("auth-service", r -> r.path("/api/auth/**")
                        .uri("http://localhost:8081"))

                // Business Service (Port 8082)
                .route("business-users", r -> r.path("/api/users/**")
                        .uri("http://localhost:8082"))
                .route("business-venues", r -> r.path("/api/venues/**")
                        .uri("http://localhost:8082"))
                .route("business-reviews", r -> r.path("/api/reviews/**")
                        .uri("http://localhost:8082"))
                .route("business-venuetypes", r -> r.path("/api/venuetypes/**")
                        .uri("http://localhost:8082"))
                .route("business-cities", r -> r.path("/api/cities/**")
                        .uri("http://localhost:8082"))
                .route("business-states", r -> r.path("/api/states/**")
                        .uri("http://localhost:8082"))
                .route("business-service-providers", r -> r.path("/api/service-providers/**")
                        .uri("http://localhost:8082"))
                .route("business-ai", r -> r.path("/api/ai/**")
                        .uri("http://localhost:8082"))
                .route("business-master", r -> r.path("/api/master/**")
                        .uri("http://localhost:8082"))
                .route("business-timeslots", r -> r.path("/api/timeslots/**")
                        .uri("http://localhost:8082"))

                // Transaction Service (Port 8083)
                .route("transaction-bookings", r -> r.path("/api/bookings/**")
                        .uri("http://localhost:8083"))
                .route("transaction-payments", r -> r.path("/api/payments/**")
                        .uri("http://localhost:8083"))
                .build();
    }
}
