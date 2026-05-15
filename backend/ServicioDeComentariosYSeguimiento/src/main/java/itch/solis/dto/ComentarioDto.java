package itch.solis.dto;

import java.time.LocalDateTime;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ComentarioDto {

    private Long id;
    private Long incidenciaId;
    private Long usuarioId;
    private String mensaje;
    private LocalDateTime fecha;
}