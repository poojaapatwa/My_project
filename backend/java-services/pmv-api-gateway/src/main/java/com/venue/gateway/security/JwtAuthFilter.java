package com.venue.gateway.security;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

@Component
public class JwtAuthFilter implements GlobalFilter, Ordered {

    private final JwtService jwtService;

    // Public endpoints that do not require JWT token verification in API Gateway
    private static final List<String> PUBLIC_ENDPOINTS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/logout",
            "/api/venues",
            "/api/reviews",
            "/api/venuetypes",
            "/api/cities",
            "/api/states",
            "/api/master",
            "/api/timeslots",
            "/api/ai",
            "/api/service-providers/service-types"
    );

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        // 1. Allow public endpoints & preflight OPTIONS requests without JWT check
        if ("OPTIONS".equalsIgnoreCase(request.getMethod().name()) || isPublicEndpoint(path)) {
            return chain.filter(exchange);
        }

        // 2. Extract JWT token from Authorization header OR HttpOnly Cookie
        String token = extractToken(request);

        // 3. Verify JWT token
        if (token == null || !jwtService.validateToken(token)) {
            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return exchange.getResponse().setComplete();
        }

        // Forward request to target microservice
        return chain.filter(exchange);
    }

    private boolean isPublicEndpoint(String path) {
        return PUBLIC_ENDPOINTS.stream().anyMatch(path::startsWith);
    }

    private String extractToken(ServerHttpRequest request) {
        // 1. Check Authorization header
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        // 2. Check HttpOnly Cookies named "jwt" or "token"
        HttpCookie jwtCookie = request.getCookies().getFirst("jwt");
        if (jwtCookie != null) {
            return jwtCookie.getValue();
        }

        HttpCookie tokenCookie = request.getCookies().getFirst("token");
        if (tokenCookie != null) {
            return tokenCookie.getValue();
        }

        return null;
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
