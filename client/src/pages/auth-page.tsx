import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Store, Shield, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("login");

  // Form states
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    email: "",
    username: "",
    password: "",
    role: "merchant" as "merchant" | "admin",
    storeName: "",
    storeDescription: "",
    storeCategory: "",
  });

  // Redirect if already logged in
  if (user) {
    if (user.role === "merchant") {
      navigate("/merchant");
    } else if (user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/");
    }
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = registerData.role === "merchant" 
      ? registerData 
      : {
          email: registerData.email,
          username: registerData.username,
          password: registerData.password,
          role: registerData.role,
          storeName: null,
          storeDescription: null,
          storeCategory: null,
        };
    registerMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-primary hover:text-primary/80">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à l'accueil
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Forms */}
          <div className="max-w-md mx-auto w-full">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-primary mb-2">SUPERMARCHE</h1>
              <p className="text-gray-600">Accédez à votre espace</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-center">Connexion / Inscription</CardTitle>
                <CardDescription className="text-center">
                  Connectez-vous ou créez un compte pour accéder à la plateforme
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Connexion</TabsTrigger>
                    <TabsTrigger value="register">Inscription</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email</Label>
                        <Input
                          id="login-email"
                          type="email"
                          required
                          value={loginData.email}
                          onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="login-password">Mot de passe</Label>
                        <Input
                          id="login-password"
                          type="password"
                          required
                          value={loginData.password}
                          onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? "Connexion..." : "Se connecter"}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="register-role">Type de compte</Label>
                        <Select
                          value={registerData.role}
                          onValueChange={(value: "merchant" | "admin") => 
                            setRegisterData(prev => ({ ...prev, role: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="merchant">Marchand</SelectItem>
                            <SelectItem value="admin">Administrateur</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-email">Email</Label>
                        <Input
                          id="register-email"
                          type="email"
                          required
                          value={registerData.email}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-username">Nom d'utilisateur</Label>
                        <Input
                          id="register-username"
                          type="text"
                          required
                          value={registerData.username}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, username: e.target.value }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-password">Mot de passe</Label>
                        <Input
                          id="register-password"
                          type="password"
                          required
                          value={registerData.password}
                          onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                        />
                      </div>

                      {registerData.role === "merchant" && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="store-name">Nom de la boutique</Label>
                            <Input
                              id="store-name"
                              type="text"
                              required
                              value={registerData.storeName}
                              onChange={(e) => setRegisterData(prev => ({ ...prev, storeName: e.target.value }))}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="store-category">Catégorie</Label>
                            <Select
                              value={registerData.storeCategory}
                              onValueChange={(value) => 
                                setRegisterData(prev => ({ ...prev, storeCategory: value }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Choisir une catégorie" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="bio">Produits biologiques</SelectItem>
                                <SelectItem value="tech">Électronique</SelectItem>
                                <SelectItem value="fashion">Mode & Accessoires</SelectItem>
                                <SelectItem value="home">Maison & Jardin</SelectItem>
                                <SelectItem value="books">Livres & Culture</SelectItem>
                                <SelectItem value="sports">Sports & Loisirs</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="store-description">Description de la boutique</Label>
                            <Textarea
                              id="store-description"
                              placeholder="Décrivez votre boutique..."
                              value={registerData.storeDescription}
                              onChange={(e) => setRegisterData(prev => ({ ...prev, storeDescription: e.target.value }))}
                            />
                          </div>
                        </>
                      )}

                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? "Création..." : "Créer le compte"}
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right side - Hero */}
          <div className="text-center lg:text-left">
            <div className="max-w-lg mx-auto lg:mx-0">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Rejoignez la Marketplace de Demain
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                SUPERMARCHE connecte les marchands locaux avec leurs clients grâce à une plateforme moderne et intuitive.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <Store className="w-8 h-8 text-primary mb-4 mx-auto sm:mx-0" />
                  <h3 className="font-semibold text-gray-900 mb-2">Pour les Marchands</h3>
                  <p className="text-sm text-gray-600">
                    Gérez vos produits, suivez vos commandes et développez votre activité.
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <Shield className="w-8 h-8 text-secondary mb-4 mx-auto sm:mx-0" />
                  <h3 className="font-semibold text-gray-900 mb-2">Sécurisé</h3>
                  <p className="text-sm text-gray-600">
                    Paiements sécurisés et transactions protégées pour tous.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
