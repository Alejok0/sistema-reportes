package com.chilpancingo.__incidencias_service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.chilpancingo.__incidencias_service.dto.*;
import com.chilpancingo.__incidencias_service.service.IncidenciaService;

@RestController
@RequestMapping("/incidencias")
public class IncidenciaController {

    @Autowired
    private IncidenciaService incidenciaService;

    @PostMapping
    public IncidenciaResponse crear(@RequestBody IncidenciaRequest request) {
        return incidenciaService.crear(request);
    }

    @GetMapping
    public List<IncidenciaResponse> listar() {
        return incidenciaService.listar();
    }

    @GetMapping("/{id}")
    public IncidenciaResponse obtener(@PathVariable Long id) {
        return incidenciaService.obtener(id);
    }

    @PutMapping("/{id}")
    public IncidenciaResponse actualizar(@PathVariable Long id,
                                         @RequestBody IncidenciaRequest request) {
        return incidenciaService.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        incidenciaService.eliminar(id);
    }
}