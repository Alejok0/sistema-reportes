package itch.solis.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import itch.solis.entity.ComentarioEvidencia;

public interface ComentarioEvidenciaRepository extends JpaRepository<ComentarioEvidencia, Long> {

    List<ComentarioEvidencia> findByComentarioIdOrderByFechaAsc(Long comentarioId);
}
