package com.chilpancingo.__gestion_service.service;

import com.chilpancingo.__gestion_service.dto.*;

import java.util.List;

public interface GestionService {

    // Departamento
    DepartamentoResponse crearDepartamento(DepartamentoRequest request);
    List<DepartamentoResponse> listarDepartamentos();
    DepartamentoResponse obtenerDepartamento(Long id);
    void eliminarDepartamento(Long id);

    // Personal
    PersonalResponse crearPersonal(PersonalRequest request);
    List<PersonalResponse> listarPersonal();
    List<PersonalResponse> listarPorDepartamento(Long idDepartamento);
    PersonalResponse obtenerPersonal(Long id);
    void eliminarPersonal(Long id);
}