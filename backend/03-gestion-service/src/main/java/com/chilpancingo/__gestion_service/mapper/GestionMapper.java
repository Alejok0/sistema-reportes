package com.chilpancingo.__gestion_service.mapper;

import com.chilpancingo.__gestion_service.dto.*;
import com.chilpancingo.__gestion_service.entity.*;

public class GestionMapper {

    // Departamento
    public static Departamento toEntity(DepartamentoRequest dto) {
        Departamento d = new Departamento();
        d.setNombre(dto.getNombre());
        d.setDescripcion(dto.getDescripcion());
        return d;
    }

    public static DepartamentoResponse toResponse(Departamento d) {
        DepartamentoResponse dto = new DepartamentoResponse();
        dto.setId(d.getId());
        dto.setNombre(d.getNombre());
        dto.setDescripcion(d.getDescripcion());
        return dto;
    }

    // Personal
    public static Personal toEntity(PersonalRequest dto) {
        Personal p = new Personal();
        p.setNombre(dto.getNombre());
        p.setPuesto(dto.getPuesto());
        p.setIdDepartamento(dto.getIdDepartamento());
        return p;
    }

    public static PersonalResponse toResponse(Personal p) {
        PersonalResponse dto = new PersonalResponse();
        dto.setId(p.getId());
        dto.setNombre(p.getNombre());
        dto.setPuesto(p.getPuesto());
        dto.setIdDepartamento(p.getIdDepartamento());
        return dto;
    }
}