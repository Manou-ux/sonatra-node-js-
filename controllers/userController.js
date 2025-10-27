const db = require('../config/db');
const bcrypt = require('bcryptjs');

module.exports = {
    registerClient: (req, res) => {
        const { nom, prenom, email, motDePasse } = req.body;
        const hashedPassword = bcrypt.hashSync(motDePasse, 10);

        const sql = `INSERT INTO utilisateurs (nom, prenom, email, motDePasse, idRole) VALUES ('${nom}', '${prenom}', '${email}', '${hashedPassword}', 1)`;
        db.query(sql, (err, result) => {
            if (err) throw err;
            
            // Rediriger vers la page d'inscription avec un paramètre de succès
            res.redirect('/registerClient?success=1');
        });
    },

registerAdmin: (req, res) => {
    const { nom, prenom, email, motDePasse } = req.body;
    const hashedPassword = bcrypt.hashSync(motDePasse, 10);

    const sql = `INSERT INTO utilisateurs (nom, prenom, email, motDePasse, idRole) VALUES ('${nom}', '${prenom}', '${email}', '${hashedPassword}', 2)`;
    db.query(sql, (err, result) => {
        if (err) throw err;
        
        // Rediriger vers la page d'inscription avec un paramètre de succès
        res.redirect('/registerAdmin?success=1');
    });
},

loginClient: (req, res) => {
    const { email, motDePasse } = req.body;

    const sql = `SELECT * FROM utilisateurs WHERE email = ? AND idRole = 1`;
    db.query(sql, [email], (err, result) => {
        if (err) throw err;

        if (result.length > 0 && bcrypt.compareSync(motDePasse, result[0].motDePasse)) {
            // Stockage dans la session
            req.session.userId = result[0].idUtilisateur;
            req.session.clientEmail = result[0].email;
            req.session.clientPassword = motDePasse; // ⚠️ Pour test uniquement !

            res.redirect('/clientDashboard');
        } else {
            // Rediriger vers la page de login avec un paramètre d'erreur
            res.redirect('/loginClient?error=1');
        }
    });
},

    
loginAdmin: (req, res) => {
    const { email, motDePasse } = req.body;

    const sql = `SELECT * FROM utilisateurs WHERE email = '${email}' AND idRole = 2`;
    db.query(sql, (err, result) => {
        if (err) throw err;
        if (result.length > 0 && bcrypt.compareSync(motDePasse, result[0].motDePasse)) {
            res.redirect('/adminDashboard');
        } else {
            // Rediriger vers la page de login avec un paramètre d'erreur
            res.redirect('/loginAdmin?error=1');
        }
    });
},
    

addChauffeur: (req, res) => {
    const { nom, prenom, cin, telephone } = req.body;

    const sql = `INSERT INTO chauffeur (nom, prenom, cin, telephone) VALUES ('${nom}', '${prenom}', '${cin}', '${telephone}')`;
    db.query(sql, (err, result) => {
        if (err) throw err;
        // Rediriger vers la page d'ajout de chauffeur avec un paramètre de succès
        res.redirect('/addChauffeur?success=1');
    });
},
    getChauffeurs: (req, res) => {
        const sql = 'SELECT * FROM chauffeur';
        db.query(sql, (err, results) => {
            if (err) throw err;
            res.json(results);
        });
    },
    
    deleteChauffeur: (req, res) => {
        const { idChauffeur } = req.query; // 👈 ici, pas 'id'
        const sql = 'DELETE FROM chauffeur WHERE idChauffeur = ?';
        db.query(sql, [idChauffeur], (err, result) => {
            if (err) throw err;
            res.redirect('/listChauffeurs');
        });
    },
    getChauffeur: (req, res) => {
        const { id } = req.query;
        const sql = 'SELECT * FROM chauffeur WHERE idChauffeur = ?';
        db.query(sql, [id], (err, results) => {
            if (err) throw err;
            if (results.length > 0) {
                res.json(results[0]);
            } else {
                res.status(404).send('Chauffeur non trouvé');
            }
        });
    },
    
    updateChauffeur: (req, res) => {
        const { idChauffeur, nom, prenom, cin, telephone } = req.body;
        const sql = `
            UPDATE chauffeur 
            SET nom = ?, prenom = ?, cin = ?, telephone = ? 
            WHERE idChauffeur = ?
        `;
        db.query(sql, [nom, prenom, cin, telephone, idChauffeur], (err, result) => {
            if (err) throw err;
            res.redirect('/listChauffeurs');
        });
    },

addVehicule: (req, res) => {
    const { immatriculation, marque, modele, nbPlaces, couleur, annee } = req.body;
    const sql = `
        INSERT INTO vehicule (immatriculation, marque, modele, nbPlaces, couleur, annee)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [immatriculation, marque, modele, nbPlaces, couleur, annee], (err, result) => {
        if (err) throw err;
        // Rediriger vers la page d'ajout de véhicule avec un paramètre de succès
        res.redirect('/addVehicule?success=1');
    });
},

getVehicules: (req, res) => {
    db.query('SELECT * FROM vehicule', (err, results) => {
        if (err) throw err;
        res.json(results);
    });
},

deleteVehicule: (req, res) => {
    const { idVehicule } = req.query;
    db.query('DELETE FROM vehicule WHERE idVehicule = ?', [idVehicule], (err, result) => {
        if (err) throw err;
        res.redirect('/listVehicules');
    });
},

getVehicule: (req, res) => {
    const { id } = req.query;
    db.query('SELECT * FROM vehicule WHERE idVehicule = ?', [id], (err, results) => {
        if (err) throw err;
        res.json(results[0]);
    });
},

updateVehicule: (req, res) => {
    const { idVehicule, immatriculation, marque, modele, nbPlaces, couleur, annee } = req.body;
    const sql = `
        UPDATE vehicule
        SET immatriculation = ?, marque = ?, modele = ?, nbPlaces = ?, couleur = ?, annee = ?
        WHERE idVehicule = ?
    `;
    db.query(sql, [immatriculation, marque, modele, nbPlaces, couleur, annee, idVehicule], (err, result) => {
        if (err) throw err;
        res.redirect('/listVehicules');
    });
},

// Nouvelle fonction pour récupérer un véhicule par son ID (pour les modales)
getVehiculeById: (req, res) => {
    const { id } = req.query;
    db.query('SELECT * FROM vehicule WHERE idVehicule = ?', [id], (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: 'Erreur lors de la récupération du véhicule' });
        } else {
            res.json(results[0] || {});
        }
    });
},

// === TRAJET ===
addTrajet: (req, res) => {
  const { villeDepart, villeArrivee, distanceTrajet, dateDepart, heureDepart, dureeEstimee, prixPlace, idVehicule, idChauffeur } = req.body;

  const sql = `
    INSERT INTO trajet (villeDepart, villeArrivee, distanceTrajet, dateDepart, heureDepart, dureeEstimee, prixPlace, idVehicule, idChauffeur)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [villeDepart, villeArrivee, distanceTrajet, dateDepart, heureDepart, dureeEstimee || null, prixPlace, idVehicule, idChauffeur],
    (err, result) => {
      if (err) throw err;
      // Rediriger vers la page d'ajout de trajet avec un paramètre de succès
      res.redirect('/addTrajet?success=1');
    }
  );
},

getTrajets: (req, res) => {
  db.query('SELECT * FROM trajet', (err, results) => {
    if (err) throw err;
    res.json(results);
  });
},

deleteTrajet: (req, res) => {
  const { idTrajet } = req.query;
  db.query('DELETE FROM trajet WHERE idTrajet = ?', [idTrajet], (err, result) => {
    if (err) throw err;
    res.redirect('/listTrajets');
  });
},

getTrajet: (req, res) => {
  const { id } = req.query;
  db.query('SELECT * FROM trajet WHERE idTrajet = ?', [id], (err, results) => {
    if (err) throw err;
    res.json(results[0]);
  });
},

updateTrajet: (req, res) => {
  const { idTrajet, villeDepart, villeArrivee, distanceTrajet, dateDepart, heureDepart, dureeEstimee, prixPlace, idVehicule, idChauffeur } = req.body;

  const sql = `
    UPDATE trajet 
    SET villeDepart = ?, villeArrivee = ?, distanceTrajet = ?, dateDepart = ?, heureDepart = ?, dureeEstimee = ?, prixPlace = ?, idVehicule = ?, idChauffeur = ?
    WHERE idTrajet = ?
  `;

  db.query(
    sql,
    [villeDepart, villeArrivee, distanceTrajet, dateDepart, heureDepart, dureeEstimee || null, prixPlace, idVehicule, idChauffeur, idTrajet],
    (err, result) => {
      if (err) throw err;
      res.redirect('/listTrajets');
    }
  );
},


// === RÉSERVATIONS ===
getReservations: (req, res) => {
    db.query('SELECT * FROM reservations', (err, results) => {
        if (err) throw err;
        res.json(results);
    });
},

deleteReservation: (req, res) => {
    const { idReservation } = req.query;
    db.query('DELETE FROM reservations WHERE idReservation = ?', [idReservation], (err, result) => {
        if (err) throw err;
        res.redirect('/listReservations');
    });
},
// Ajout du module "confirmReservation"
confirmReservation: async (req, res) => {
    const { idUtilisateur, idTrajet, nombrePlaces } = req.body;
  
    try {
        // Vérifie que les infos sont valides (optionnel)
        const [trajet] = await db.query('SELECT * FROM trajet WHERE idTrajet = ?', [idTrajet]);
    
        if (trajet.length === 0) {
            return res.status(400).send('Trajet introuvable.');
        }
    
        const prixTotal = trajet[0].prixPlace * nombrePlaces;
    
        // Enregistrer la réservation
        await db.query('INSERT INTO reservations (idUtilisateur, idTrajet, nombrePlaces, prixTotal) VALUES (?, ?, ?, ?)', [idUtilisateur, idTrajet, nombrePlaces, prixTotal]);
    
        // Retourner une réponse de succès, ou rediriger ailleurs
        res.send('Réservation confirmée avec succès!');
    } catch (error) {
        console.error('Erreur lors de la réservation :', error);
        res.status(500).send('Erreur lors de la réservation.');
    }
}

      
};


// 📌 Récupérer toutes les réservations (table brute)
exports.getReservations = (req, res) => {
    const sql = "SELECT idReservation, idUtilisateur, idTrajet, nombrePlaces, prixTotal, dateReservation FROM reservations ORDER BY dateReservation DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Erreur SQL:", err);
            return res.status(500).json({ success: false, message: 'Erreur serveur' });
        }
        res.json(results);
    });
};


