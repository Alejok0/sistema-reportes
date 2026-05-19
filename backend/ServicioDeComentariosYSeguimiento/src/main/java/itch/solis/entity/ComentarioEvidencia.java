package itch.solis.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "comentario_evidencia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ComentarioEvidencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "comentario_id", nullable = false)
    private Long comentarioId;

    @Column(name = "url_imagen", nullable = false)
    private String urlImagen;

    @Column(name = "fecha", nullable = false)
    private LocalDateTime fecha;
}
