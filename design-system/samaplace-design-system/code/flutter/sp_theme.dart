// SamaPlace — thème Material 3 de l'application.
// Écrit à la main à partir de sp_tokens.dart (généré). Aucune valeur en dur ici :
// une couleur, une taille ou un rayon se change dans tokens.json.
import 'package:flutter/material.dart';
import 'sp_tokens.dart';

final ThemeData spTheme = ThemeData(
  useMaterial3: true,
  fontFamily: 'PlusJakartaSans',
  scaffoldBackgroundColor: SpCouleurs.fond,
  colorScheme: const ColorScheme(
    brightness: Brightness.light,
    primary: SpCouleurs.primaire,
    onPrimary: SpCouleurs.surPrimaire,
    primaryContainer: SpCouleurs.accentDoux,
    onPrimaryContainer: SpCouleurs.primaire,
    secondary: SpCouleurs.accent,
    onSecondary: SpCouleurs.primaire,
    tertiary: SpCouleurs.succes,
    onTertiary: SpCouleurs.primaire,
    error: SpCouleurs.alerte,
    onError: SpCouleurs.surPrimaire,
    errorContainer: SpCouleurs.alerteDoux,
    onErrorContainer: SpCouleurs.alerte,
    surface: SpCouleurs.carte,
    onSurface: SpCouleurs.encre,
    onSurfaceVariant: SpCouleurs.encreDouce,
    outline: SpCouleurs.bordureChamp,
    outlineVariant: SpCouleurs.bordure,
  ),
  textTheme: const TextTheme(
    displaySmall: SpTextes.montant,
    headlineMedium: SpTextes.titre1,
    titleLarge: SpTextes.titre2,
    titleMedium: SpTextes.titre3,
    bodyLarge: SpTextes.corps,
    bodyMedium: SpTextes.aide,
    labelLarge: SpTextes.bouton,
    labelMedium: SpTextes.mention,
    labelSmall: SpTextes.onglet,
  ).apply(bodyColor: SpCouleurs.encre, displayColor: SpCouleurs.encre),

  // Bouton principal : 56 px, pleine largeur, rayon 16.
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(
      backgroundColor: SpCouleurs.primaire,
      foregroundColor: SpCouleurs.surPrimaire,
      disabledBackgroundColor: SpCouleurs.desactive,
      disabledForegroundColor: SpCouleurs.desactiveTexte,
      minimumSize: const Size.fromHeight(SpEspaces.bouton),
      padding: const EdgeInsets.symmetric(horizontal: SpEspaces.e6),
      textStyle: SpTextes.bouton,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SpRayons.bouton)),
    ),
  ),

  // Bouton secondaire : fond bleu ciel doux, texte bleu roi.
  outlinedButtonTheme: OutlinedButtonThemeData(
    style: OutlinedButton.styleFrom(
      backgroundColor: SpCouleurs.accentDoux,
      foregroundColor: SpCouleurs.primaire,
      side: BorderSide.none,
      minimumSize: const Size.fromHeight(SpEspaces.bouton),
      padding: const EdgeInsets.symmetric(horizontal: SpEspaces.e6),
      textStyle: SpTextes.bouton,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SpRayons.bouton)),
    ),
  ),

  // Bouton discret : lien souligné, 48 px de haut.
  textButtonTheme: TextButtonThemeData(
    style: TextButton.styleFrom(
      foregroundColor: SpCouleurs.lien,
      minimumSize: const Size(SpEspaces.cible, SpEspaces.cible),
      textStyle: SpTextes.boutonCompact.copyWith(decoration: TextDecoration.underline),
    ),
  ),

  // Champs : 64 px, rayon 16, libellé toujours visible au-dessus (pas de libellé flottant).
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: SpCouleurs.carte,
    floatingLabelBehavior: FloatingLabelBehavior.always,
    contentPadding: const EdgeInsets.symmetric(horizontal: SpEspaces.e4, vertical: SpEspaces.e5),
    labelStyle: SpTextes.corpsFort.copyWith(color: SpCouleurs.encre),
    helperStyle: SpTextes.aide.copyWith(color: SpCouleurs.encreDouce),
    errorStyle: SpTextes.aide.copyWith(color: SpCouleurs.alerte),
    helperMaxLines: 3,
    errorMaxLines: 3,
    border: _contour(SpCouleurs.bordureChamp, 2),
    enabledBorder: _contour(SpCouleurs.bordureChamp, 2),
    focusedBorder: _contour(SpCouleurs.focus, 3),
    errorBorder: _contour(SpCouleurs.alerte, 2),
    focusedErrorBorder: _contour(SpCouleurs.alerte, 3),
    disabledBorder: _contour(SpCouleurs.desactive, 2),
  ),

  cardTheme: CardThemeData(
    color: SpCouleurs.carte,
    elevation: 0,
    margin: EdgeInsets.zero,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SpRayons.carte)),
  ),

  // Barre de navigation basse : 72 px, 4 entrées au plus, libellés toujours visibles.
  navigationBarTheme: NavigationBarThemeData(
    height: SpEspaces.nav,
    backgroundColor: SpCouleurs.carte,
    indicatorColor: SpCouleurs.accentDoux,
    labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
    labelTextStyle: WidgetStateProperty.resolveWith(
      (etats) => SpTextes.onglet.copyWith(
        color: etats.contains(WidgetState.selected) ? SpCouleurs.primaire : SpCouleurs.encreDouce,
      ),
    ),
  ),

  appBarTheme: const AppBarTheme(
    toolbarHeight: SpEspaces.entete,
    backgroundColor: SpCouleurs.fond,
    foregroundColor: SpCouleurs.encre,
    elevation: 0,
    scrolledUnderElevation: 0,
    centerTitle: false,
    titleTextStyle: SpTextes.titre3,
  ),

  bottomSheetTheme: const BottomSheetThemeData(
    backgroundColor: SpCouleurs.carte,
    showDragHandle: true,
    dragHandleColor: SpCouleurs.bordure,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(SpRayons.feuille)),
    ),
  ),

  chipTheme: ChipThemeData(
    backgroundColor: SpCouleurs.carte,
    selectedColor: SpCouleurs.accentDoux,
    labelStyle: SpTextes.boutonCompact.copyWith(color: SpCouleurs.primaire),
    side: const BorderSide(color: SpCouleurs.bordureChamp, width: 2),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SpRayons.pastille)),
  ),

  progressIndicatorTheme: const ProgressIndicatorThemeData(
    color: SpCouleurs.succes,
    linearTrackColor: SpCouleurs.accentDoux,
    linearMinHeight: 10,
  ),

  dividerTheme: const DividerThemeData(color: SpCouleurs.bordure, thickness: 1, space: 1),
  materialTapTargetSize: MaterialTapTargetSize.padded,
);

OutlineInputBorder _contour(Color couleur, double epaisseur) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(SpRayons.champ),
      borderSide: BorderSide(color: couleur, width: epaisseur),
    );
