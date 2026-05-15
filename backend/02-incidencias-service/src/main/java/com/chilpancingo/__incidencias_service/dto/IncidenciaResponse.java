package com.chilpancingo.__incidencias_service.dto;

import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter @Setter
public class IncidenciaResponse {

    private Long id;
    private Long tipoIncidenciaId;
    private Long departamentoId;
    private String estado;
    private LocalDateTime fechaCreacion;
}