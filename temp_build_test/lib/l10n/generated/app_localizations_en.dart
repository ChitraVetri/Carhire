// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get welcomeHeadline => 'Drive Your Ambition.';

  @override
  String get welcomeSubtext =>
      'Unlock exclusive access to premium vehicles and experience the ultimate freedom of the open road.';

  @override
  String get getStartedButton => 'Get Started';

  @override
  String get signInButton => 'Already have an account? Sign In';

  @override
  String get loginTitle => 'Welcome Back';

  @override
  String get loginSubtext => 'Sign in to continue your journey.';

  @override
  String get registrationTitle => 'Create Your Account';

  @override
  String get registrationSubtext =>
      'Join us and start your premium experience.';

  @override
  String get emailLabel => 'Email';

  @override
  String get passwordLabel => 'Password';

  @override
  String get fullNameLabel => 'Full Name';

  @override
  String get loginButton => 'Login';

  @override
  String get registerButton => 'Create Account';

  @override
  String get noAccountPrompt => 'Don\'t have an account?';

  @override
  String get signUpLink => 'Sign Up';

  @override
  String get hasAccountPrompt => 'Already have an account?';

  @override
  String get signInLink => 'Sign In';
}
