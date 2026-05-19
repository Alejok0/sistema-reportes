package com.chilpancingo.__incidencias_service.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import com.chilpancingo.__incidencias_service.security.JwtAuthFilter;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Autowired
    private JwtAuthFilter jwtAuthFilter;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())

            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/reportes/usuario/**").hasAnyAuthority("ROLE_CIUDADANO", "ROLE_ADMINISTRADOR", "CIUDADANO", "ADMINISTRADOR")

            	    .requestMatchers(HttpMethod.GET, "/reportes/**")
            	        .authenticated()

            	    .requestMatchers(HttpMethod.POST, "/reportes/**")
            	        .hasAuthority("ROLE_CIUDADANO")

            	    .requestMatchers(HttpMethod.PUT, "/reportes/**")
            	        .hasAnyAuthority("ROLE_VERIFICADOR", "ROLE_ADMINISTRADOR")

            	    .requestMatchers("/incidencias/**")
            	        .hasAnyAuthority("ROLE_RESPONSABLE", "ROLE_ADMINISTRADOR")

            	    .requestMatchers("/bitacora/**")
            	        .hasAuthority("ROLE_ADMINISTRADOR")

            	    .anyRequest()
            	        .authenticated()
            	)

            .addFilterBefore(
                jwtAuthFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}