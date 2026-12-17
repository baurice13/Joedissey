export const STORY = {
  "dailyStoryLimit": 6,
  "chapters": [
    {
      "id": "ch1",
      "number": 1,
      "title": "L'Intégration",
      "subtitle": "Premiers pas sur le plateau de Saclay",
      "themeColor": "#f6c927",
      "mapBgKey": "histoire_ch1",
      "stages": [
        {
          "id": "ch1_s1",
          "number": "1-1",
          "title": "Le Forum des Assos",
          "speaker": "BDE Intégration",
          "dialogue": "Bienvenue à CentraleSupélec ! Avant de choisir ton asso, montre-nous si ton équipe tient le rythme !",
          "mapPos": { "left": 28, "top": 76 },
          "intro": [
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "Te voilà enfin sur le plateau de Saclay ! Bienvenue au Forum des Assos : il y a des stands partout… et du bruit là-bas !"
            },
            {
              "speakerId": "bde",
              "side": "right",
              "mood": "excited",
              "text": "Hé, le nouveau ! Halte-là ! Avant de faire le tour des stands, le BDE teste ton sens du rythme !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Un premier combat pour s'échauffer ? Parfait ! Choisis tes 5 meilleures cartes et montre-leur de quel bois on se chauffe."
            }
          ],
          "outro": [
            {
              "speakerId": "bde",
              "side": "right",
              "text": "Pas mal du tout ! Tu as de la ressource pour un premier jour…"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Attends… tu entends ce gros BOUM BOUM qui vient de la résidence ? On dirait que la fête commence déjà !"
            }
          ],
          "enemyStatMult": 0.72,
          "xpReward": 30,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-001", "row": "front" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-002", "row": "back" }
          ]
        },
        {
          "id": "ch1_s2",
          "number": "1-2",
          "title": "Ambiance Résidence",
          "speaker": "Grosse Caisse Solo",
          "dialogue": "Les voisins ont essayé de dormir à 23h... mauvaise idée un soir d'intég' !",
          "mapPos": { "left": 66, "top": 52 },
          "intro": [
            {
              "speakerId": "narrator",
              "text": "23h00, couloir de la résidence. Les murs vibrent au rythme d'une percussion improbable."
            },
            {
              "speakerId": "grosse_caisse",
              "side": "right",
              "mood": "excited",
              "text": "BOUM ! BOUM ! Les voisins ont essayé de dormir à 23h… mauvaise idée un soir d'intég' !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Haha, j'adore l'ambiance ! Mais si on veut passer dans le couloir, va falloir couvrir son tempo."
            }
          ],
          "outro": [
            {
              "speakerId": "grosse_caisse",
              "side": "right",
              "text": "Okay, okay, tu gères la cadence ! Mais si tu veux du vrai vacarme, file à la soirée du BDE !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "La soirée BDE ? Prépare ton deck, le comité au complet nous attend déjà sur le dancefloor."
            }
          ],
          "enemyStatMult": 0.82,
          "xpReward": 40,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-009", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch1_s3",
          "number": "1-3",
          "title": "Boss : Soirée BDE",
          "speaker": "BDE Intégration",
          "dialogue": "Tu passes le test d'intégration ! Voyons si tu résistes à notre équipe complète.",
          "mapPos": { "left": 34, "top": 27 },
          "intro": [
            {
              "speakerId": "bde",
              "side": "right",
              "mood": "excited",
              "text": "Te revoilà ! Cette fois, c'est le grand test d'intégration : toute l'équipe du BDE est sur scène !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "Attention, leur ligne avant encaisse bien. Regarde leurs placements avant de lancer le combat !"
            },
            {
              "speakerId": "bde",
              "side": "right",
              "mood": "angry",
              "text": "Son à fond, lumières allumées… Voyons si tu tiens jusqu'au bout de la nuit !"
            }
          ],
          "outro": [
            {
              "speakerId": "bde",
              "side": "right",
              "text": "Chapeau ! Intégration validée haut la main ! Tu fais officiellement partie du campus."
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Génial ! Profite bien de tes récompenses… parce que demain matin, c'est Amphi Eiffel à 8h15 !"
            }
          ],
          "enemyStatMult": 0.92,
          "xpReward": 60,
          "firstClearBoosters": 2,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        }
      ]
    },
    {
      "id": "ch2",
      "number": 2,
      "title": "Les Premiers Cours",
      "subtitle": "Amphis matinaux et tableaux noirs",
      "themeColor": "#6ea8fe",
      "mapBgKey": "histoire_ch2",
      "stages": [
        {
          "id": "ch2_s1",
          "number": "2-1",
          "title": "Amphi Eiffel 8h15",
          "speaker": "Amphi Eiffel 8h15",
          "dialogue": "Le café de la machine est tiède et ton énergie fond à vue d'œil...",
          "mapPos": { "left": 30, "top": 76 },
          "intro": [
            {
              "speakerId": "narrator",
              "text": "Lundi matin, 8h14. Il pleut sur Saclay. Le café de la machine est tiède."
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "whisper",
              "text": "Pssst… réveille-toi ! L'Amphi Eiffel est déjà plein et tout le monde s'endort sur son clavier."
            },
            {
              "speakerId": "amphi",
              "side": "right",
              "text": "Bienvenue en Amphi Eiffel 8h15… Tes paupières sont lourdes, ton énergie fond à vue d'œil…"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Ne cède pas à la sieste ! Envoie une équipe bien réveillée !"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Ouf, on a survécu aux 2 heures d'amphi ! Et écoute… on dirait des cuivres dans le couloir d'à côté !"
            }
          ],
          "enemyStatMult": 0.96,
          "xpReward": 55,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch2_s2",
          "number": "2-2",
          "title": "TD de Cuivres",
          "speaker": "Trombone à Coulisse",
          "dialogue": "Entre deux équations, on révise les glissandos dans les couloirs de Bouygues !",
          "mapPos": { "left": 68, "top": 52 },
          "intro": [
            {
              "speakerId": "trombone",
              "side": "right",
              "mood": "excited",
              "text": "BWA-WAAA ! Entre deux équations, on révise les glissandos dans les couloirs de Bouygues !"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Un trombone en plein couloir de TD ?! Voilà enfin des gens sérieux ! Dis-moi, tu joues où ?"
            },
            {
              "speakerId": "trombone",
              "side": "right",
              "text": "Dans la meilleure bande du campus ! Mais je te donne l'adresse seulement si tu tiens face à nos cuivres !"
            }
          ],
          "outro": [
            {
              "speakerId": "trombone",
              "side": "right",
              "text": "Super groove ! On répète au Local Fanfare… mais chut, v'là le Prof d'Analyse qui arrive !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "Trop tard pour se cacher : il a déjà sa craie à la main !"
            }
          ],
          "enemyStatMult": 1.02,
          "xpReward": 65,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch2_s3",
          "number": "2-3",
          "title": "Boss : Prof d'Analyse",
          "speaker": "Prof d'Analyse",
          "dialogue": "Montrez-moi que votre stratégie converge. Attention, je purge tous les buffs !",
          "mapPos": { "left": 32, "top": 27 },
          "intro": [
            {
              "speakerId": "prof_analyse",
              "side": "right",
              "mood": "angry",
              "text": "Silence dans les couloirs ! Puisque vous avez tant d'énergie, au tableau : interro surprise !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "Aïe… c'est le Prof d'Analyse ! Méfie-toi, son équipe adore purger les bonus et casser les combos."
            },
            {
              "speakerId": "prof_analyse",
              "side": "right",
              "text": "Montrez-moi que votre stratégie converge uniformément. Vous avez 5 cartes !"
            }
          ],
          "outro": [
            {
              "speakerId": "prof_analyse",
              "side": "right",
              "text": "Hm… Démonstration élégante. C'est validé ! Vous pouvez descendre au sous-sol retrouver vos bruyants camarades."
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "YEEES ! Partiel en poche ! Direction le Local Fanfare : il est temps de rencontrer La Band'à Joe !"
            }
          ],
          "enemyStatMult": 1.08,
          "xpReward": 80,
          "firstClearBoosters": 2,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        }
      ]
    },
    {
      "id": "ch3",
      "number": 3,
      "title": "La Première Répèt'",
      "subtitle": "Rencontre avec La Band'à Joe, Babaj et Le Chigre",
      "themeColor": "#ff8c42",
      "mapBgKey": "histoire_ch3",
      "stages": [
        {
          "id": "ch3_s1",
          "number": "3-1",
          "title": "Le Local Fanfare",
          "speaker": "Chef de Fanfare",
          "dialogue": "Descends au local ! Ici ça sent l'huile de piston et les riffs jaunes et noirs.",
          "mapPos": { "left": 28, "top": 76 },
          "intro": [
            {
              "speakerId": "narrator",
              "text": "Sous-sol du campus. Derrière une porte couverte de stickers jaunes et noirs résonne un riff de cuivres."
            },
            {
              "speakerId": "chef_fanfare",
              "side": "right",
              "mood": "excited",
              "text": "Descends au local ! Ici ça sent l'huile de piston, la bonne humeur et les riffs jaunes et noirs !"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "On y est ! C'est le QG de La Band'à Joe. Le Chef veut voir si ton deck suit sa baguette !"
            }
          ],
          "outro": [
            {
              "speakerId": "chef_fanfare",
              "side": "right",
              "text": "Bravo, t'as le feu sacré ! Maintenant, avant de jouer avec toute la bande, tu dois passer devant nos deux mascottes…"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Héhé… ça veut dire Babaj… et moi ! Attends-toi à une petite surprise."
            }
          ],
          "enemyStatMult": 1.12,
          "xpReward": 80,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch3_s2",
          "number": "3-2",
          "title": "Les Mascottes Débarquent",
          "speaker": "Le Chigre & Babaj",
          "dialogue": "Babaj te protège… mais Le Chigre te fixe avec son regard vide. Tiens bon !",
          "mapPos": { "left": 66, "top": 52 },
          "intro": [
            {
              "speakerId": "babaj",
              "side": "right",
              "text": "Salut l'ami ! Moi c'est Babaj. On m'a dit que tu voulais rejoindre la répèt' ?"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "Pour ce combat, je passe de l'autre côté avec Babaj ! Voyons si tu as retenu mes conseils…"
            },
            {
              "speakerId": "babaj",
              "side": "right",
              "text": "Promis, je reste fair-play… mais méfie-toi du regard vide du Chigre. En garde !"
            }
          ],
          "outro": [
            {
              "speakerId": "babaj",
              "side": "right",
              "mood": "excited",
              "text": "Impressionnant ! Tu es prêt pour le grand final."
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Bon, je reviens dans ton camp ! Regarde derrière toi : toute La Band'à Joe est en place !"
            }
          ],
          "enemyStatMult": 1.18,
          "xpReward": 95,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-003", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" }
          ]
        },
        {
          "id": "ch3_s3",
          "number": "3-3",
          "title": "Boss Final : La Band'à Joe",
          "speaker": "La Band'à Joe",
          "dialogue": "Toute la fanfare est réunie ! Bats-nous pour décrocher la carte Exclusive 👑 La Band'à Joe !",
          "mapPos": { "left": 34, "top": 27 },
          "intro": [
            {
              "speakerId": "bandajoe",
              "side": "right",
              "mood": "excited",
              "text": "Toute la fanfare est réunie pour le morceau final ! Trompettes, saxos, soubas, percussions… tout le monde est là !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "excited",
              "text": "C'est le grand moment ! Si tu remportes ce duel, tu décroches la carte Exclusive 👑 La Band'à Joe !"
            },
            {
              "speakerId": "bandajoe",
              "side": "right",
              "text": "Un, deux, un-deux-trois-quatre… Que le meilleur l'emporte !"
            }
          ],
          "outro": [
            {
              "speakerId": "bandajoe",
              "side": "right",
              "mood": "excited",
              "text": "OUAAAIS ! Quelle performance ! Bienvenue officiellement dans La Band'à Joe !"
            },
            {
              "speakerId": "babaj",
              "side": "right",
              "text": "La carte Exclusive 👑 La Band'à Joe est à toi ! Elle ne peut pas être échangée, c'est ton trophée."
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Et ce n'est que le début de ta Joedissey ! La Tour des Combats, le PvP au 3DKR et de prochains chapitres t'attendent !"
            }
          ],
          "enemyStatMult": 1.24,
          "xpReward": 130,
          "firstClearBoosters": 2,
          "exclusiveCardId": "BAJ-007",
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-007", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" }
          ]
        }
      ]
    }
  ]
};
