package com.chilpancingo.__incidencias_service.dto;

import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class ReporteRequest {

    private Long usuarioId;

    private Long ubicacionId;

    private String descripcion;

    // rutas de imágenes/evidencias
    private List<String> evidenciaRutas;

	private String estado;
}