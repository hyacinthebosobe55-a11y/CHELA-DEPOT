import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

const supabaseUrl = String.fromEnvironment('SUPABASE_URL');
const supabaseKey = String.fromEnvironment('SUPABASE_ANON_KEY');

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  if (supabaseUrl.isNotEmpty && supabaseKey.isNotEmpty) {
    await Supabase.initialize(url: supabaseUrl, anonKey: supabaseKey);
  }
  runApp(const ChelaDepotApp());
}

class ChelaDepotApp extends StatelessWidget {
  const ChelaDepotApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'DÉPÔT CHELA',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF185A37),
            brightness: Brightness.light,
          ),
          scaffoldBackgroundColor: const Color(0xFFF5F7F4),
          useMaterial3: true,
          inputDecorationTheme: const InputDecorationTheme(
            border: OutlineInputBorder(),
            filled: true,
            fillColor: Colors.white,
          ),
        ),
        home: const LoginPage(),
      );
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  bool hidePassword = true;
  bool loading = false;

  @override
  void dispose() {
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  Future<void> signIn() async {
    if (supabaseUrl.isEmpty || supabaseKey.isEmpty) {
      showMessage('Configuration Supabase manquante. Il faut compiler avec SUPABASE_URL et SUPABASE_ANON_KEY.');
      return;
    }
    final email = emailController.text.trim();
    final password = passwordController.text;
    if (email.isEmpty || password.isEmpty) {
      showMessage('Entrez votre e-mail et votre mot de passe.');
      return;
    }
    setState(() => loading = true);
    try {
      final auth = await Supabase.instance.client.auth.signInWithPassword(
        email: email,
        password: password,
      );
      final user = auth.user;
      if (user == null) throw const AuthException('Connexion non confirmée.');

      final profile = await Supabase.instance.client
          .from('profiles')
          .select('nom_complet, role, actif')
          .eq('id', user.id)
          .maybeSingle();

      if (profile == null) {
        await Supabase.instance.client.auth.signOut();
        throw const AuthException('Profil introuvable. Contactez l’administrateur.');
      }
      if (profile['actif'] == false) {
        await Supabase.instance.client.auth.signOut();
        throw const AuthException('Ce compte est désactivé.');
      }
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(
          builder: (_) => HomePage(
            name: profile['nom_complet']?.toString() ?? email,
            role: profile['role']?.toString() ?? 'utilisateur',
          ),
        ),
      );
    } on AuthException catch (e) {
      showMessage(e.message);
    } on PostgrestException catch (e) {
      showMessage('Erreur du profil : ${e.message}. Vérifiez les droits RLS de profiles.');
    } catch (e) {
      showMessage('Connexion impossible : ${e.toString()}');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  void showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), duration: const Duration(seconds: 5)),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      height: 100,
                      decoration: BoxDecoration(
                        color: const Color(0xFF185A37),
                        borderRadius: BorderRadius.circular(24),
                      ),
                      child: const Icon(Icons.forest, color: Colors.white, size: 54),
                    ),
                    const SizedBox(height: 24),
                    const Text('DÉPÔT CHELA',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold)),
                    const Text('Gestion de dépôt de bois',
                        textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
                    const SizedBox(height: 32),
                    TextField(
                      controller: emailController,
                      keyboardType: TextInputType.emailAddress,
                      autocorrect: false,
                      decoration: const InputDecoration(
                        labelText: 'Adresse e-mail',
                        prefixIcon: Icon(Icons.email_outlined),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: passwordController,
                      obscureText: hidePassword,
                      decoration: InputDecoration(
                        labelText: 'Mot de passe',
                        prefixIcon: const Icon(Icons.lock_outline),
                        suffixIcon: IconButton(
                          icon: Icon(hidePassword ? Icons.visibility : Icons.visibility_off),
                          onPressed: () => setState(() => hidePassword = !hidePassword),
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                    FilledButton.icon(
                      onPressed: loading ? null : signIn,
                      icon: loading
                          ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                          : const Icon(Icons.login),
                      label: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        child: Text(loading ? 'Connexion...' : 'Se connecter'),
                      ),
                    ),
                    const SizedBox(height: 12),
                    const Text('Accès réservé aux comptes créés par l’administrateur.',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 12, color: Colors.black54)),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
}

class HomePage extends StatelessWidget {
  const HomePage({super.key, required this.name, required this.role});
  final String name;
  final String role;

  @override
  Widget build(BuildContext context) {
    final modules = [
      ('Produits & stock', Icons.inventory_2_outlined),
      ('Approvisionnements', Icons.local_shipping_outlined),
      ('Ventes', Icons.point_of_sale_outlined),
      ('Clients', Icons.people_outline),
      ('Paiements & dettes', Icons.account_balance_wallet_outlined),
      ('Dépenses & caisse', Icons.payments_outlined),
      ('Rapports & statistiques', Icons.bar_chart_outlined),
      ('Utilisateurs', Icons.manage_accounts_outlined),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('DÉPÔT CHELA'),
        backgroundColor: const Color(0xFF185A37),
        foregroundColor: Colors.white,
        actions: [
          IconButton(
            tooltip: 'Déconnexion',
            icon: const Icon(Icons.logout),
            onPressed: () async {
              if (supabaseUrl.isNotEmpty && supabaseKey.isNotEmpty) {
                await Supabase.instance.client.auth.signOut();
              }
              if (context.mounted) {
                Navigator.of(context).pushAndRemoveUntil(
                  MaterialPageRoute(builder: (_) => const LoginPage()),
                  (_) => false,
                );
              }
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: const Color(0xFFE1EFE5),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Bienvenue, $name',
                      style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Text('Profil : $role'),
                  const Text('Votre espace de gestion du bois'),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 1.25,
            ),
            itemCount: modules.length,
            itemBuilder: (context, index) {
              final module = modules[index];
              return Card(
                child: InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () => ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('${module.$1} : écran en cours de développement')),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(module.$2, size: 32, color: const Color(0xFF185A37)),
                        const SizedBox(height: 10),
                        Text(module.$1,
                            textAlign: TextAlign.center,
                            style: const TextStyle(fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
