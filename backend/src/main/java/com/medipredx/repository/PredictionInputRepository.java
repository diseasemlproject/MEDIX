package com.medipredx.repository;

import com.medipredx.entity.Prediction;
import com.medipredx.entity.PredictionInput;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PredictionInputRepository extends JpaRepository<PredictionInput, Long> {
    List<PredictionInput> findByPrediction(Prediction prediction);
}
