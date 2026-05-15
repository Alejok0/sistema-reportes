package com.chilpancingo.__gestion_service.controller;

import com.chilpancingo.__gestion_service.dto.*;
import com.chilpancingo.__gestion_service.service.GestionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/gestion")
public class GestionController {

    @Autowired
    private GestionService gestionService;

    // Departamentos
    @PostMapping("/departamentos")
    public DepartamentoResponse crearDepartamento(@RequestBody DepartamentoRequest request) {
        return gestionService.crearDepartamento(request);
    }

    @GetMapping("/departamentos")
    public List<DepartamentoResponse> listarDepartamentos() {
        return gestionService.listarDepartamentos();
    }

    @GetMapping("/departamentos/{id}")
    public DepartamentoResponse obtenerDepartamento(@PathVariable Long id) {
        return gestionService.obtenerDepartamento(id);
    }

    @DeleteMapping("/departamentos/{id}")
    public void eliminarDepartamento(@PathVariable Long id) {
        gestionService.eliminarDepartamento(id);
    }

    // Personal
    @PostMapping("/personal")
    public PersonalResponse crearPersonal(@RequestBody PersonalRequest request) {
        return gestionService.crearPersonal(request);
    }

    @GetMapping("/personal")
    public List<PersonalResponse> listarPersonal() {
        return gestionService.listarPersonal();
    }

    @GetMapping("/personal/departamento/{id}")
    public List<PersonalResponse> porDepartamento(@PathVariable Long id) {
        return gestionService.listarPorDepartamento(id);
    }

    @GetMapping("/personal/{id}")
    public PersonalResponse obtenerPersonal(@PathVariable Long id) {
        return gestionService.obtenerPersonal(id);
    }

    @DeleteMapping("/personal/{id}")
    public void eliminarPersonal(@PathVariable Long id) {
        gestionService.eliminarPersonal(id);
    }
}