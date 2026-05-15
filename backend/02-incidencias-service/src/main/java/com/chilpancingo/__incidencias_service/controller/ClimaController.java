package com.chilpancingo.__incidencias_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chilpancingo.__incidencias_service.service.ClimaService;

import java.util.List;
import java.util.Map;

@RestController
public class ClimaController {

    private final ClimaService service;

    public ClimaController(ClimaService service) {
        this.service = service;
    }

    @GetMapping("/clima")
    public List<Map<String, Object>> clima() {
        return service.obtenerClima();
    }
}