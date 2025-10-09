import { useState, useEffect } from "react";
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
    role: "merchant" as const,
    storeName: "",
    storeDescription: "",
    storeCategory: "",
    // Informations personnelles
    firstName: "",
    lastName: "",
    phoneNumber: "",
    idNumber: "",
    idType: "CNI",
    // Informations de localisation
    businessAddress: "",
    city: "",
    region: "",
    country: "Senegal",
    postalCode: "",
    businessPhone: "",
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === "merchant") {
        navigate("/merchant");
      } else if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "delivery") {
        navigate("/delivery");
      } else {
        navigate("/");
      }
    }
  }, [user, navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(registerData);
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
                    <TabsTrigger value="login" className={activeTab === "delivery-login" || activeTab === "admin-login" ? "hidden" : ""}>Connexion</TabsTrigger>
                    <TabsTrigger value="register" className={activeTab === "delivery-login" || activeTab === "admin-login" ? "hidden" : ""}>Inscription</TabsTrigger>
                  </TabsList>
                  
                  {(activeTab === "delivery-login" || activeTab === "admin-login") && (
                    <div className="mb-4">
                      <Button 
                        onClick={() => setActiveTab("login")} 
                        variant="ghost" 
                        size="sm"
                        className="mb-2"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
                      </Button>
                    </div>
                  )}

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
                    
                    <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                      <Button 
                        onClick={() => setActiveTab("admin-login")}
                        variant="outline"
                        className="w-full" 
                      >
                        <Shield className="mr-2 h-4 w-4" />
                        Connexion Administrateur
                      </Button>
                      <Button 
                        onClick={() => setActiveTab("delivery-login")}
                        variant="outline"
                        className="w-full" 
                      >
                        <Store className="mr-2 h-4 w-4" />
                        Connexion Livreur
                      </Button>
                      <p className="text-xs text-gray-500 text-center">
                        Accès réservé aux livreurs et administrateurs
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-4">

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
                                <SelectItem value="alimentation">Alimentation</SelectItem>
                                <SelectItem value="beaute">Beauté & Cosmétiques</SelectItem>
                                <SelectItem value="auto">Automobile</SelectItem>
                                <SelectItem value="sante">Santé & Bien-être</SelectItem>
                                <SelectItem value="art">Art & Décoration</SelectItem>
                                <SelectItem value="bijoux">Bijoux & Montres</SelectItem>
                                <SelectItem value="agriculture">Agriculture & Elevage</SelectItem>
                                <SelectItem value="textile">Textile traditionnel</SelectItem>
                                <SelectItem value="artisanat">Artisanat local</SelectItem>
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

                          {/* Section Informations Personnelles */}
                          <div className="border-t pt-4 mt-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Informations Personnelles</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="first-name">Prénom</Label>
                                <Input
                                  id="first-name"
                                  type="text"
                                  required
                                  value={registerData.firstName}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, firstName: e.target.value }))}
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="last-name">Nom</Label>
                                <Input
                                  id="last-name"
                                  type="text"
                                  required
                                  value={registerData.lastName}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, lastName: e.target.value }))}
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="phone-number">Numéro de téléphone</Label>
                              <Input
                                id="phone-number"
                                type="tel"
                                required
                                placeholder="+221 77 123 45 67"
                                value={registerData.phoneNumber}
                                onChange={(e) => setRegisterData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="id-type">Type de pièce d'identité</Label>
                                <Select
                                  value={registerData.idType}
                                  onValueChange={(value) => 
                                    setRegisterData(prev => ({ ...prev, idType: value }))
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Choisir le type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="CNI">Carte Nationale d'Identité</SelectItem>
                                    <SelectItem value="Passeport">Passeport</SelectItem>
                                    <SelectItem value="Permis">Permis de Conduire</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="id-number">Numéro de la pièce</Label>
                                <Input
                                  id="id-number"
                                  type="text"
                                  required
                                  placeholder="Ex: 1234567890123"
                                  value={registerData.idNumber}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, idNumber: e.target.value }))}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Section Localisation */}
                          <div className="border-t pt-4 mt-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-3">Localisation de votre Business</h3>
                            
                            <div className="space-y-2">
                              <Label htmlFor="business-address">Adresse commerciale</Label>
                              <Textarea
                                id="business-address"
                                placeholder="Adresse complète de votre boutique..."
                                required
                                value={registerData.businessAddress}
                                onChange={(e) => setRegisterData(prev => ({ ...prev, businessAddress: e.target.value }))}
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="city">Ville</Label>
                                <Input
                                  id="city"
                                  type="text"
                                  required
                                  placeholder="Ex: Dakar"
                                  value={registerData.city}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, city: e.target.value }))}
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="region">Région</Label>
                                <Input
                                  id="region"
                                  type="text"
                                  required
                                  placeholder="Ex: Dakar"
                                  value={registerData.region}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, region: e.target.value }))}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="postal-code">Code postal (optionnel)</Label>
                                <Input
                                  id="postal-code"
                                  type="text"
                                  placeholder="Ex: 10000"
                                  value={registerData.postalCode}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, postalCode: e.target.value }))}
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="business-phone">Téléphone commercial</Label>
                                <Input
                                  id="business-phone"
                                  type="tel"
                                  placeholder="+221 33 123 45 67"
                                  value={registerData.businessPhone}
                                  onChange={(e) => setRegisterData(prev => ({ ...prev, businessPhone: e.target.value }))}
                                />
                              </div>
                            </div>
                          </div>

                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? "Création..." : "Créer le compte"}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="admin-login">
                    <div className="space-y-4">
                      <div className="text-center mb-4">
                        <h3 className="text-lg font-semibold">Connexion Administrateur</h3>
                        <p className="text-sm text-gray-600">
                          Connectez-vous avec vos identifiants administrateur
                        </p>
                      </div>
                      
                      <form onSubmit={handleAdminLogin} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="admin-email">Email Administrateur</Label>
                          <Input
                            id="admin-email"
                            type="email"
                            required
                            placeholder="admin@supermarche.com"
                            value={loginData.email}
                            onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                            data-testid="input-admin-email"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="admin-password">Mot de passe Administrateur</Label>
                          <Input
                            id="admin-password"
                            type="password"
                            required
                            placeholder="Entrez votre mot de passe"
                            value={loginData.password}
                            onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                            data-testid="input-admin-password"
                          />
                        </div>
                        <Button 
                          type="submit" 
                          className="w-full" 
                          disabled={loginMutation.isPending}
                          data-testid="button-admin-login"
                        >
                          <Shield className="mr-2 h-4 w-4" />
                          {loginMutation.isPending ? "Connexion..." : "Se connecter en tant qu'administrateur"}
                        </Button>
                      </form>
                      
                      <div className="text-center text-sm text-gray-600 mt-4">
                        <p>⚠️ Accès réservé aux administrateurs autorisés</p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="delivery-login">
                    <div className="space-y-4">
                      <div className="text-center mb-4">
                        <h3 className="text-lg font-semibold">Connexion Livreur</h3>
                        <p className="text-sm text-gray-600">
                          Connectez-vous avec vos identifiants de livreur
                        </p>
                      </div>
                      
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="delivery-email">Email</Label>
                          <Input
                            id="delivery-email"
                            type="email"
                            required
                            value={loginData.email}
                            onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="delivery-password">Mot de passe</Label>
                          <Input
                            id="delivery-password"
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
                          <Store className="mr-2 h-4 w-4" />
                          {loginMutation.isPending ? "Connexion..." : "Se connecter en tant que livreur"}
                        </Button>
                      </form>
                      
                      <div className="text-center text-sm text-gray-600">
                        <p>Pas de compte livreur ?</p>
                        <p>Contactez votre marchand pour obtenir vos identifiants</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Right side - Hero */}
          <div className="text-center lg:text-left">
            <div className="max-w-lg mx-auto lg:mx-0">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Rejoignez la Marketplace de Confiance
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                SUPERMARCHE connecte les marchands vérifiés avec leurs clients grâce à une plateforme sécurisée et transparente.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <Store className="w-8 h-8 text-primary mb-4 mx-auto sm:mx-0" />
                  <h3 className="font-semibold text-gray-900 mb-2">Marchands Vérifiés</h3>
                  <p className="text-sm text-gray-600">
                    Inscription avec vérification d'identité pour établir la confiance des clients.
                  </p>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <Shield className="w-8 h-8 text-secondary mb-4 mx-auto sm:mx-0" />
                  <h3 className="font-semibold text-gray-900 mb-2">Traçabilité</h3>
                  <p className="text-sm text-gray-600">
                    Localisation précise et identité vérifiée de chaque marchand.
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
