package com.chilpancingo.__incidencias_service.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import com.chilpancingo.__incidencias_service.dto.UbicacionResponse;

@Component
public class UbicacionClient {

    private final RestTemplate restTemplate = new RestTemplate();

    public UbicacionResponse obtenerUbicacion(Long id) {
        return restTemplate.getForObject(
                "http://localhost:8084/ubicaciones/" + id,
                UbicacionResponse.class
        );
    }
}