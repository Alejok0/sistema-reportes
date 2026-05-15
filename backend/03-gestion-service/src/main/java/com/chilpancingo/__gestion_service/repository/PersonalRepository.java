package com.chilpancingo.__gestion_service.repository;

import com.chilpancingo.__gestion_service.entity.Personal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonalRepository extends JpaRepository<Personal, Long> {

    List<Personal> findByIdDepartamento(Long idDepartamento);
}