package itch.solis.dto.external;

import java.time.LocalDateTime;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class IncidenciaResponseDto {

    private Long id;
    private String titulo;
    private String descripcion;
    private String tipoIncidencia;
    private String estado;
    private LocalDateTime fechaReporte;
    private Long usuarioId;
    private Long ubicacionId;
    private Long departamentoId;
    private Long personalId;
}