package com.medipredx.repository;

import com.medipredx.entity.Disease;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiseaseRepository extends JpaRepository<Disease, Long> {
    Optional<Disease> findByCode(String code);
    List<Disease> findByActiveTrueOrderByDisplayOrderAsc();
    List<Disease> findByCategoryAndActiveTrue(String category);

    @Query("SELECT DISTINCT d.category FROM Disease d WHERE d.active = true")
    List<String> findDistinctCategories();

    @Query("SELECT d FROM Disease d WHERE d.active = true AND (LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.description) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(d.category) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Disease> searchActiveDiseases(String query);
}
