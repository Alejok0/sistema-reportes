package itch.solis.dto;

import java.time.LocalDateTime;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificacionDto {

    private Long id;
    private Long usuarioId;
    private String mensaje;
    private LocalDateTime fecha;
    private String estado;
}