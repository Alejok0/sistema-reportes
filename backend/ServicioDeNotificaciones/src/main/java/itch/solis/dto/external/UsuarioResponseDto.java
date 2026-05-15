package itch.solis.dto.external;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioResponseDto {

    private Long id;
    private String nombre;
    private String email;
    private String telefono;
    private String rol;
    private LocalDateTime fechaRegistro;
    private Boolean estado;
}