package com.medipredx.repository;

import com.medipredx.entity.ModelVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ModelVersionRepository extends JpaRepository<ModelVersion, Long> {
    Optional<ModelVersion> findByDiseaseCode(String diseaseCode);
    List<ModelVersion> findByOrderByDiseaseNameAsc();
}
