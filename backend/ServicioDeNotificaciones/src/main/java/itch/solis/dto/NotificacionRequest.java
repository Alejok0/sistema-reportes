package itch.solis.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NotificacionRequest {

    private Long usuarioId;
    private String mensaje;
    private Long reporteId;
    private Long incidenciaId;
}