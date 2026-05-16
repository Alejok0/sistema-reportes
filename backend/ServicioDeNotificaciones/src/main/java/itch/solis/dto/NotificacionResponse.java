package itch.solis.dto;

import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NotificacionResponse {

    private Long id;
    private Long usuarioId;
    private String mensaje;
    private Boolean leida;
    private Long reporteId;
    private Long incidenciaId;
    private LocalDateTime fecha;
}