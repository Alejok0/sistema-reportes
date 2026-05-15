package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IncidenciaRequest {

    private Long tipoIncidenciaId;
    private Long departamentoId;
    private String estado; // opcional
}