package com.chilpancingo.__incidencias_service.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.chilpancingo.__incidencias_service.entity.Bitacora;
import com.chilpancingo.__incidencias_service.repository.BitacoraRepository;

@RestController
@RequestMapping("/bitacora")
public class BitacoraController {

    @Autowired
    private BitacoraRepository repository;

    @GetMapping
    public List<Bitacora> listar() {
        return repository.findAll();
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<Bitacora> porUsuario(@PathVariable Long usuarioId) {
        return repository.findByUsuarioId(usuarioId);
    }

    @GetMapping("/reporte/{reporteId}")
    public List<Bitacora> porReporte(@PathVariable Long reporteId) {
        return repository.findByReporteId(reporteId);
    }

    @GetMapping("/incidencia/{incidenciaId}")
    public List<Bitacora> porIncidencia(@PathVariable Long incidenciaId) {
        return repository.findByIncidenciaId(incidenciaId);
    }
    
    @GetMapping("/acciones")
    public Map<String, Long> resumenAcciones() {

        Map<String, Long> resumen = new HashMap<>();

        repository.findAll().forEach(b -> {
            resumen.put(
                b.getAccion(),
                resumen.getOrDefault(b.getAccion(), 0L) + 1
            );
        });

        return resumen;
    }
    
    @GetMapping("/modulo/{modulo}")
    public List<Bitacora> porModulo(@PathVariable String modulo) {
        return repository.findByModulo(modulo);
    }
}