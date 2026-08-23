package com.medipredx.repository;

import com.medipredx.entity.Disease;
import com.medipredx.entity.DiseaseField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiseaseFieldRepository extends JpaRepository<DiseaseField, Long> {
    List<DiseaseField> findByDiseaseOrderByDisplayOrderAsc(Disease disease);
}
