package itch.solis.dto;

import java.time.LocalDateTime;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvidenciaDto {

    private Long id;
    private Long incidenciaId;
    private String urlImagen;
    private LocalDateTime fecha;
}