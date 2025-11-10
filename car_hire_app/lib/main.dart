import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:car_hire_app/l10n/generated/app_localizations.dart';
import 'package:car_hire_app/main_screen.dart';
import 'package:car_hire_app/welcome_screen.dart';

Future<void> main() async {
  runZonedGuarded<Future<void>>(() async {
    WidgetsFlutterBinding.ensureInitialized();
    await dotenv.load(fileName: ".env");
    runApp(SwiftHireApp());
  }, (error, stack) {
    print('Caught error in main: $error');
    print(stack);
  });
}

class SwiftHireApp extends StatefulWidget {
  const SwiftHireApp({super.key});

  @override
  State<SwiftHireApp> createState() => _SwiftHireAppState();

  static void setLocale(BuildContext context, Locale newLocale) {
    _SwiftHireAppState? state = context.findAncestorStateOfType<_SwiftHireAppState>();
    state?.changeLanguage(newLocale);
  }
}

class _SwiftHireAppState extends State<SwiftHireApp> {
  Locale? _locale;

  void changeLanguage(Locale locale) {
    setState(() {
      _locale = locale;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Swift Hire',
      locale: _locale,
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      theme: ThemeData.dark().copyWith(
        primaryColor: const Color(0xFFD4AF37), // Gold
        scaffoldBackgroundColor: const Color(0xFF121212), // Off-black
        colorScheme: const ColorScheme.dark().copyWith(
          primary: const Color(0xFFD4AF37), // Gold
          secondary: const Color(0xFFD4AF37), // Gold
          onPrimary: Colors.black, // Text on Gold
          surface: const Color(0xFF1E1E1E), // Card backgrounds
        ),
        bottomNavigationBarTheme: const BottomNavigationBarThemeData(
          backgroundColor: Color(0xFF1E1E1E),
          selectedItemColor: Color(0xFFD4AF37),
          unselectedItemColor: Colors.grey,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: Colors.transparent,
          elevation: 0,
          iconTheme: IconThemeData(color: Colors.white),
          titleTextStyle: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
        ),
      ),
      initialRoute: '/home',
      routes: {
        '/welcome': (context) => WelcomeScreen(),
        '/home': (context) => MainScreen(),
      },
      debugShowCheckedModeBanner: false,
    );
  }
}
