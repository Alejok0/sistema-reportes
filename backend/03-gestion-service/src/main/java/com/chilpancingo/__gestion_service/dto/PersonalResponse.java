package com.chilpancingo.__gestion_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PersonalResponse {

    private Long id;
    private String nombre;
    private String puesto;
    private Long idDepartamento;

    // getters y setters
}