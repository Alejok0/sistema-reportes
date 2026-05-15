package com.chilpancingo.__gestion_service.repository;

import com.chilpancingo.__gestion_service.entity.Departamento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartamentoRepository extends JpaRepository<Departamento, Long> {
}