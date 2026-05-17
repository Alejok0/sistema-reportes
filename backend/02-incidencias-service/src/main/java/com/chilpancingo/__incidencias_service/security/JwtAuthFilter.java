package com.chilpancingo.__incidencias_service.security;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        System.out.println("JWT FILTER PASO POR: " + request.getMethod() + " " + request.getRequestURI());
        System.out.println("AUTH HEADER: " + request.getHeader("Authorization"));

        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            System.out.println("JWT SIN HEADER");
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);

        boolean valido = jwtService.tokenValido(token);

        System.out.println("JWT TOKEN VALIDO: " + valido);

        if (!valido) {
            filterChain.doFilter(request, response);
            return;
        }

        Claims claims = jwtService.extraerClaims(token);

        String email = claims.getSubject();
        String rol = claims.get("rol", String.class);

        System.out.println("JWT EMAIL: " + email);
        System.out.println("JWT ROL: " + rol);

        if (email == null || rol == null) {
            System.out.println("JWT EMAIL O ROL NULL");
            filterChain.doFilter(request, response);
            return;
        }

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority(rol))
                );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        System.out.println("AUTH SET: " + SecurityContextHolder.getContext().getAuthentication());

        filterChain.doFilter(request, response);
    }
}
