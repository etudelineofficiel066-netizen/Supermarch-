import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus, Truck, Phone, Mail, ToggleLeft, ToggleRight, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

// Schema pour créer un livreur
const createDelivererSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  firstName: z.string().min(1, "Le prénom est requis"),
  lastName: z.string().min(1, "Le nom est requis"),
  phoneNumber: z.string().min(1, "Le numéro de téléphone est requis"),
});

type CreateDelivererForm = z.infer<typeof createDelivererSchema>;

interface Deliverer {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  isActive: boolean;
  createdAt: string;
}

export function DeliveryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Récupérer les livreurs du marchand
  const { data: deliverers = [], isLoading } = useQuery<Deliverer[]>({
    queryKey: ["/api/merchant/deliverers"],
    enabled: !!user && user.role === "merchant",
  });

  // Formulaire pour créer un livreur
  const form = useForm<CreateDelivererForm>({
    resolver: zodResolver(createDelivererSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
    },
  });

  // Mutation pour créer un livreur
  const createDelivererMutation = useMutation({
    mutationFn: async (data: CreateDelivererForm) => {
      return await apiRequest("POST", "/api/merchant/deliverers", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/deliverers"] });
      toast({ title: "Livreur créé avec succès" });
      form.reset();
      setIsDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Erreur", 
        description: error.message || "Erreur lors de la création du livreur",
        variant: "destructive" 
      });
    }
  });

  // Mutation pour activer/désactiver un livreur
  const toggleDelivererMutation = useMutation({
    mutationFn: async ({ delivererId, isActive }: { delivererId: string; isActive: boolean }) => {
      return await apiRequest("PATCH", `/api/merchant/deliverers/${delivererId}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/merchant/deliverers"] });
      toast({ title: "Statut du livreur mis à jour" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Erreur", 
        description: error.message || "Erreur lors de la mise à jour",
        variant: "destructive" 
      });
    }
  });

  const onSubmit = (data: CreateDelivererForm) => {
    createDelivererMutation.mutate(data);
  };

  const handleToggleDeliverer = (delivererId: string, currentStatus: boolean) => {
    toggleDelivererMutation.mutate({ 
      delivererId, 
      isActive: !currentStatus 
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Chargement...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-blue-600" />
              Mes Livreurs
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Gérez l'équipe de livraison de votre boutique
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <UserPlus className="w-4 h-4 mr-2" />
                Ajouter un Livreur
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Nouveau Livreur</DialogTitle>
                <DialogDescription>
                  Créez un compte livreur pour votre boutique. Le livreur recevra ses identifiants par email.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Prénom</FormLabel>
                          <FormControl>
                            <Input placeholder="Prénom" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nom</FormLabel>
                          <FormControl>
                            <Input placeholder="Nom de famille" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom d'utilisateur</FormLabel>
                        <FormControl>
                          <Input placeholder="nom_utilisateur" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="email@exemple.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Téléphone</FormLabel>
                        <FormControl>
                          <Input placeholder="+221 XX XXX XX XX" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mot de passe temporaire</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Mot de passe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" disabled={createDelivererMutation.isPending} className="flex-1">
                      {createDelivererMutation.isPending ? "Création..." : "Créer le livreur"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Annuler
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {deliverers.length === 0 ? (
          <div className="text-center py-12">
            <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun livreur</h3>
            <p className="text-gray-600 mb-4">Ajoutez votre premier livreur pour commencer les livraisons</p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Ajouter un Livreur
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {deliverers.map((deliverer) => (
              <div key={deliverer.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium text-gray-900">
                        {deliverer.firstName} {deliverer.lastName}
                      </h3>
                      <Badge variant={deliverer.isActive ? "default" : "secondary"}>
                        {deliverer.isActive ? "Actif" : "Inactif"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        {deliverer.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {deliverer.phoneNumber}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      @{deliverer.username} • Créé le {new Date(deliverer.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleToggleDeliverer(deliverer.id, deliverer.isActive)}
                      variant="outline"
                      size="sm"
                      disabled={toggleDelivererMutation.isPending}
                    >
                      {deliverer.isActive ? (
                        <ToggleRight className="w-4 h-4 mr-1 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 mr-1 text-gray-400" />
                      )}
                      {deliverer.isActive ? "Désactiver" : "Activer"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}