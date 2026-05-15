package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CambioEstadoRequest {
    private String nuevoEstado;
    private Long usuarioId;
}
