const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const db = require('./config/db');
const userController = require('./controllers/userController');
const app = express();

// MIDDLEWARES EN PREMIER
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const session = require('express-session');


// configurer EJS comme moteur de vues
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');


app.use(session({
    secret: 'tonSecretIci', // clé secrète pour sécuriser la session
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 } // durée de vie de 1 heure
}));


app.use('/assets', express.static(path.join(__dirname, 'assets')));


app.use(express.static(path.join(__dirname, 'assets')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/registerClient', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'registerClient.html'));
});

app.get('/registerAdmin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'registerAdmin.html'));
});

app.get('/loginClient', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'loginClient.html'));
});

app.get('/loginAdmin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'loginAdmin.html'));
});

app.post('/registerClient', userController.registerClient);
app.post('/registerAdmin', userController.registerAdmin);
app.post('/loginClient', userController.loginClient);
app.post('/loginAdmin', userController.loginAdmin);

const PORT = 3000;

// ADMIN
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
app.get('/adminDashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'adminDashboard.html'));
});

app.get('/addChauffeur', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'addChauffeur.html'));
});

app.post('/addChauffeur', userController.addChauffeur);

app.get('/listChauffeurs', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'listChauffeurs.html'));
});

app.get('/getChauffeurs', userController.getChauffeurs);
app.get('/deleteChauffeur', userController.deleteChauffeur);

// `/editChauffeur` sera ajouté après pour modification

app.get('/editChauffeur', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'editChauffeur.html'));
});

app.get('/getChauffeur', userController.getChauffeur);
app.post('/editChauffeur', userController.updateChauffeur);

// Ajout de vues
app.get('/addVehicule', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'addVehicule.html'));
});
app.post('/addVehicule', userController.addVehicule);

app.get('/listVehicules', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'listVehicules.html'));
});
app.get('/getVehicules', userController.getVehicules);
app.get('/deleteVehicule', userController.deleteVehicule);

app.get('/editVehicule', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'editVehicule.html'));
});
app.get('/getVehicule', userController.getVehicule);
app.post('/updateVehicule', userController.updateVehicule);


// === Trajets ===
app.get('/addTrajet', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'addTrajet.html'));
});
app.post('/addTrajet', userController.addTrajet);

app.get('/listTrajets', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'listTrajets.html'));
});
app.get('/getTrajets', userController.getTrajets);
app.get('/deleteTrajet', userController.deleteTrajet);

app.get('/editTrajet', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'editTrajet.html'));
});
app.get('/getTrajet', userController.getTrajet);
app.post('/updateTrajet', userController.updateTrajet);


// === Réservations ===
app.get('/listReservations', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'listReservations.html'));
});
app.get('/getReservations', userController.getReservations);
app.get('/deleteReservation', userController.deleteReservation);


//CLIENT
app.get('/clientDashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'clientDashboard.html'));
});


// Route pour récupérer les trajets disponibles
app.get('/getTrajets', (req, res) => {
    const sql = `
        SELECT t.*, v.immatriculation, c.nom AS nomChauffeur, c.prenom AS prenomChauffeur
        FROM trajet t
        JOIN vehicule v ON t.idVehicule = v.idVehicule
        JOIN chauffeur c ON t.idChauffeur = c.idChauffeur
    `;
    db.query(sql, (err, results) => {
        if (err) throw err;
        res.json(results); // Retourne la liste des trajets en JSON
    });
});

// Route pour traiter la réservation
app.post('/reserver', (req, res) => {
    const { idTrajet, nombrePlaces } = req.body;
    const userId = req.session.userId; // Assure-toi que tu utilises la session de l'utilisateur

    // Vérifier la disponibilité des places
    const checkAvailabilitySql = `
        SELECT nbPlaces FROM trajet WHERE idTrajet = ?
    `;
    db.query(checkAvailabilitySql, [idTrajet], (err, results) => {
        if (err) throw err;

        const nbPlacesDisponibles = results[0].nbPlaces;
        if (nombrePlaces > nbPlacesDisponibles) {
            return res.send('Pas assez de places disponibles pour ce trajet');
        }

        // Réserver les places
        const insertReservationSql = `
            INSERT INTO reservation (idUtilisateur, idTrajet, nombrePlaces)
            VALUES (?, ?, ?)
        `;
        db.query(insertReservationSql, [userId, idTrajet, nombrePlaces], (err, result) => {
            if (err) throw err;

            // Mettre à jour le nombre de places disponibles
            const updatePlacesSql = `
                UPDATE trajet SET nbPlaces = nbPlaces - ? WHERE idTrajet = ?
            `;
            db.query(updatePlacesSql, [nombrePlaces, idTrajet], (err, result) => {
                if (err) throw err;
                res.send('Réservation effectuée avec succès !');
            });
        });
    });
});




// Route pour afficher la page de réservation
app.get('/reserver', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'reserver.html'));
});


app.get('/getTrajetDetails', (req, res) => {
    const idTrajet = req.query.idTrajet;
  
    // Requête à la base de données pour récupérer les informations du trajet
    db.query('SELECT * FROM trajet WHERE idTrajet = ?', [idTrajet], (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur de récupération du trajet' });
      }
  
      const trajet = result[0]; // Le premier (et seul) résultat
      res.json(trajet);
    });
});
  


// Route pour afficher la page de confirmation de réservation
app.get('/confirmReservation', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'confirmReservation.html'));
});

app.get('/meteo', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'meteo.html'));
});

app.get('/dev', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dev.html'));
});


app.get('/listTrajetsPublic', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'listTrajetsPublic.html'));
});

app.get('/statPublic', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'statPublic.html'));
});


//STAT
app.get('/reservationStats', (req, res) => {
  res.sendFile(path.join(__dirname, 'views/reservationStats.html'));
});

app.get('/reservationListe', (req, res) => {
  res.sendFile(path.join(__dirname, 'views/reservationListe.html'));
});


app.post('/confirmPassword', (req, res) => {
    const { password } = req.body;

    if (password === req.session.clientPassword) { // Pour test uniquement
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});


//stockage reservation effectuer
app.post('/addReservation', (req, res) => {
    const { idTrajet, nombrePlaces, prixTotal, nomUtilisateur } = req.body;
    const idUtilisateur = req.session.userId;

    console.log("📦 Données reçues:", req.body);

    if (!idUtilisateur) {
        return res.status(401).json({ success: false, message: 'Utilisateur non connecté' });
    }

    if (!idTrajet || !nombrePlaces || !prixTotal) {
        return res.status(400).json({ success: false, message: 'Champs manquants' });
    }

const sql = `
  INSERT INTO reservations (idUtilisateur, idTrajet, nombrePlaces, prixTotal, nomUtilisateur)
  VALUES (?, ?, ?, ?, ?)
`;
db.query(sql, [idUtilisateur, idTrajet, nombrePlaces, prixTotal, nomUtilisateur], (err, result) => {
    if (err) {
        console.error("Erreur SQL:", err);
        return res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
    return res.json({ success: true, message: 'Réservation enregistrée', idReservation: result.insertId });
});

});


// Liste des réservations
app.get('/getReservations', userController.getReservations);

// 📊 Statistiques des réservations
app.get('/getReservationStats', (req, res) => {
    const sql = `
        SELECT 
            COUNT(*) AS totalReservations,
            SUM(nombrePlaces) AS totalPlaces,
            SUM(prixTotal) AS totalRevenus,
            MIN(dateReservation) AS premiereReservation,
            MAX(dateReservation) AS derniereReservation
        FROM reservations
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Erreur SQL stats:", err);
            return res.status(500).json({ success: false, message: 'Erreur serveur' });
        }
        res.json(results[0]);
    });
});




// Supprimer réservation
app.delete('/deleteReservation/:id', (req, res) => {
  const idReservation = req.params.id;
  const sql = "DELETE FROM reservations WHERE idReservation = ?";
  db.query(sql, [idReservation], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Erreur serveur" });
    res.json({ success: true });
  });
});

// Optionnel : récupérer une réservation pour l'édition
app.get('/getReservation/:id', (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM reservations WHERE idReservation = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Erreur serveur" });
    if (result.length === 0) return res.status(404).json({ success: false, message: "Réservation non trouvée" });
    res.json(result[0]);
  });
});

// Modifier réservation
app.put('/updateReservation/:id', (req, res) => {
  const id = req.params.id;
  const { nombrePlaces, prixTotal } = req.body;
  const sql = "UPDATE reservations SET nombrePlaces = ?, prixTotal = ? WHERE idReservation = ?";
  db.query(sql, [nombrePlaces, prixTotal, id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Erreur serveur" });
    res.json({ success: true });
  });
});



