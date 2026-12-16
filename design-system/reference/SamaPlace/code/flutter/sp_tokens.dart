// SamaPlace — généré depuis tokens.json par build-tokens.mjs. Ne pas modifier à la main.
import 'dart:ui' show FontFeature;
import 'package:flutter/material.dart';

/// Couleurs : échelles puis rôles. Dans les écrans, utilisez les rôles (primaire, fond, encre…).
class SpCouleurs {
  SpCouleurs._();
  static const roi50 = Color(0xFFEEF3FB);
  static const roi100 = Color(0xFFD6E2F5);
  static const roi200 = Color(0xFFAFC5EA);
  static const roi300 = Color(0xFF7F9FD8);
  static const roi400 = Color(0xFF4C74C0);
  static const roi500 = Color(0xFF1F52A8);
  static const roi600 = Color(0xFF0B3D91);
  static const roi700 = Color(0xFF0A3379);
  static const roi800 = Color(0xFF082862);
  static const roi900 = Color(0xFF061D47);
  static const ciel50 = Color(0xFFEFF8FE);
  static const ciel100 = Color(0xFFD8EEFD);
  static const ciel200 = Color(0xFFB3DEFB);
  static const ciel300 = Color(0xFF84C8F7);
  static const ciel400 = Color(0xFF3BA7F2);
  static const ciel500 = Color(0xFF1F8ED9);
  static const ciel600 = Color(0xFF1268B3);
  static const ciel700 = Color(0xFF0F5590);
  static const ciel800 = Color(0xFF0D4573);
  static const ciel900 = Color(0xFF0B3A5F);
  static const menthe50 = Color(0xFFF0FCFA);
  static const menthe100 = Color(0xFFDDF8F3);
  static const menthe200 = Color(0xFFB9F1E8);
  static const menthe300 = Color(0xFF7FE7D6);
  static const menthe400 = Color(0xFF4FD3BE);
  static const menthe500 = Color(0xFF22B39C);
  static const menthe600 = Color(0xFF148F7C);
  static const menthe700 = Color(0xFF0B6E5F);
  static const menthe800 = Color(0xFF0A584D);
  static const menthe900 = Color(0xFF084840);
  static const glace50 = Color(0xFFF4FAFF);
  static const glace100 = Color(0xFFE8F6FF);
  static const glace200 = Color(0xFFD6E6F3);
  static const glace300 = Color(0xFFC2D6E8);
  static const ardoise50 = Color(0xFFF5F8FB);
  static const ardoise100 = Color(0xFFE6EDF4);
  static const ardoise200 = Color(0xFFCFDAE5);
  static const ardoise300 = Color(0xFFA9B8C8);
  static const ardoise400 = Color(0xFF6F86A0);
  static const ardoise500 = Color(0xFF5E6E80);
  static const ardoise600 = Color(0xFF4A5B70);
  static const ardoise700 = Color(0xFF364558);
  static const ardoise800 = Color(0xFF2A3647);
  static const ardoise900 = Color(0xFF1E2A3B);
  static const corail50 = Color(0xFFFFEDEA);
  static const corail100 = Color(0xFFFFDCD5);
  static const corail200 = Color(0xFFF6B3A7);
  static const corail600 = Color(0xFFB03A27);
  static const corail700 = Color(0xFF8F2E1F);
  static const ambre50 = Color(0xFFFFF3D6);
  static const ambre100 = Color(0xFFFFE7AD);
  static const ambre200 = Color(0xFFF2C46B);
  static const ambre600 = Color(0xFF8A5300);
  static const ambre700 = Color(0xFF6E4200);
  static const blanc = Color(0xFFFFFFFF);
  static const fond = glace100;
  static const carte = blanc;
  static const encre = ardoise900;
  static const encreDouce = ardoise600;
  static const primaire = roi600;
  static const primaireAppuye = roi700;
  static const surPrimaire = blanc;
  static const accent = ciel400;
  static const accentDoux = ciel100;
  static const lien = ciel600;
  static const focus = ciel600;
  static const succes = menthe300;
  static const succesDoux = menthe100;
  static const succesTexte = menthe700;
  static const alerte = corail600;
  static const alerteDoux = corail50;
  static const attente = ambre600;
  static const attenteDoux = ambre50;
  static const bordure = glace200;
  static const bordureChamp = ardoise400;
  static const desactive = ardoise100;
  static const desactiveTexte = ardoise600;
}

/// Espacements et tailles tactiles, en pixels logiques.
class SpEspaces {
  SpEspaces._();
  static const base = 4.0;
  static const e1 = 4.0;
  static const e2 = 8.0;
  static const e3 = 12.0;
  static const e4 = 16.0;
  static const e5 = 20.0;
  static const e6 = 24.0;
  static const e8 = 32.0;
  static const e12 = 48.0;
  static const cible = 48.0;
  static const boutonCompact = 48.0;
  static const bouton = 56.0;
  static const champ = 64.0;
  static const entete = 64.0;
  static const nav = 72.0;
}

/// Rayons des coins, en pixels logiques.
class SpRayons {
  SpRayons._();
  static const petit = 8.0;
  static const champ = 16.0;
  static const bouton = 16.0;
  static const carte = 20.0;
  static const feuille = 24.0;
  static const pastille = 999.0;
}

/// Ombres douces, teintées de bleu roi.
class SpOmbres {
  SpOmbres._();
  static const carte = [BoxShadow(color: Color(0x140B3D91), offset: Offset(0, 8), blurRadius: 24)];
  static const flottant = [BoxShadow(color: Color(0x240B3D91), offset: Offset(0, 12), blurRadius: 32)];
  static const feuille = [BoxShadow(color: Color(0x290B3D91), offset: Offset(0, -8), blurRadius: 32)];
}

/// Styles de texte. La police 'PlusJakartaSans' est déclarée dans pubspec.yaml (fichiers dans fonts/).
class SpTextes {
  SpTextes._();
  static const montant = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 40, height: 1.1, fontWeight: FontWeight.w800, letterSpacing: -0.4, fontFeatures: [FontFeature.tabularFigures()]);
  static const montantListe = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 18, height: 1.3333, fontWeight: FontWeight.w800, fontFeatures: [FontFeature.tabularFigures()]);
  static const titre1 = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 28, height: 1.2143, fontWeight: FontWeight.w700);
  static const titre2 = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 22, height: 1.2727, fontWeight: FontWeight.w700);
  static const titre3 = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 19, height: 1.3684, fontWeight: FontWeight.w700);
  static const corps = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 17, height: 1.5294, fontWeight: FontWeight.w400);
  static const corpsFort = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 17, height: 1.5294, fontWeight: FontWeight.w600);
  static const aide = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 16, height: 1.5, fontWeight: FontWeight.w500);
  static const mention = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 14, height: 1.4286, fontWeight: FontWeight.w600);
  static const bouton = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 18, height: 1.3333, fontWeight: FontWeight.w700);
  static const boutonCompact = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 16, height: 1.375, fontWeight: FontWeight.w700);
  static const onglet = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: 14, height: 1.2857, fontWeight: FontWeight.w700);
}
