package com.medipredx.security;

import com.medipredx.entity.PatientProfile;
import com.medipredx.entity.Role;
import com.medipredx.entity.User;
import com.medipredx.repository.PatientProfileRepository;
import com.medipredx.repository.RoleRepository;
import com.medipredx.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.Set;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired(required = false)
    private com.medipredx.repository.mongo.MongoUserRepository mongoUserRepository;

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        String cleanEmail = email != null ? email.toLowerCase().trim() : "";
        Optional<User> userOpt = userRepository.findByEmail(cleanEmail);

        if (userOpt.isEmpty() && mongoUserRepository != null) {
            // Restore persistent user from MongoDB Atlas upon waking up from server timeout
            try {
                Optional<com.medipredx.entity.mongo.UserDocument> mongoDoc = mongoUserRepository.findByEmail(cleanEmail);
                if (mongoDoc.isPresent()) {
                    com.medipredx.entity.mongo.UserDocument doc = mongoDoc.get();
                    User restored = new User();
                    restored.setEmail(cleanEmail);
                    restored.setPassword(doc.getPassword());
                    restored.setFullName(doc.getFullName() != null ? doc.getFullName() : "User");
                    restored.setDateOfBirth(doc.getDateOfBirth());
                    restored.setGender(doc.getGender());
                    restored.setActive(true);

                    Role userRole = roleRepository.findByName("ROLE_USER").orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
                    Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseGet(() -> roleRepository.save(new Role("ROLE_ADMIN")));

                    if (doc.getRoles() != null && doc.getRoles().contains("ROLE_ADMIN")) {
                        restored.setRoles(Set.of(userRole, adminRole));
                    } else {
                        restored.setRoles(Set.of(userRole));
                    }

                    User saved = userRepository.save(restored);
                    patientProfileRepository.save(new PatientProfile(saved));
                    userOpt = Optional.of(saved);
                }
            } catch (Exception ignored) {}
        }

        User user = userOpt.orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        return UserPrincipal.create(user);
    }
}
