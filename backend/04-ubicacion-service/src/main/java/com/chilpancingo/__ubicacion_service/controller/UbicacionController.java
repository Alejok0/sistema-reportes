package com.chilpancingo.__ubicacion_service.controller;

import com.chilpancingo.__ubicacion_service.dto.*;
import com.chilpancingo.__ubicacion_service.service.UbicacionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ubicaciones")
public class UbicacionController {

    @Autowired
    private UbicacionService ubicacionService;

    @PostMapping
    public UbicacionResponse crear(@RequestBody UbicacionRequest request) {
        return ubicacionService.crear(request);
    }

    @GetMapping
    public List<UbicacionResponse> listar() {
        return ubicacionService.listar();
    }

    @GetMapping("/{id}")
    public UbicacionResponse obtener(@PathVariable Long id) {
        return ubicacionService.obtener(id);
    }

    @GetMapping("/colonia/{colonia}")
    public List<UbicacionResponse> buscarPorColonia(@PathVariable String colonia) {
        return ubicacionService.buscarPorColonia(colonia);
    }

    @PutMapping("/{id}")
    public UbicacionResponse actualizar(@PathVariable Long id,
                                        @RequestBody UbicacionRequest request) {
        return ubicacionService.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        ubicacionService.eliminar(id);
    }
}