import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, CreditCard } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { formatPrice } from '@/lib/currency';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
let stripePromise: any = null;

if (import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
}

interface CheckoutData {
  customerName: string;
  customerEmail: string;
  deliveryAddress: string;
  cartItems: any[];
  merchantId: string;
  totalAmount: number;
}

const CheckoutForm = ({ checkoutData }: { checkoutData: CheckoutData }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/`,
      },
    });

    if (error) {
      toast({
        title: "Échec du paiement",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Paiement réussi",
        description: "Merci pour votre achat!",
      });
      navigate('/');
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Informations de paiement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        disabled={!stripe || processing} 
        className="w-full"
        size="lg"
      >
        {processing ? "Traitement..." : `Payer ${formatPrice(checkoutData.totalAmount)}`}
      </Button>
    </form>
  );
};

export default function CheckoutPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    customerName: "",
    customerEmail: "",
    deliveryAddress: "",
    cartItems: [],
    merchantId: "",
    totalAmount: 0,
  });

  // Get checkout data from localStorage or navigation state
  useEffect(() => {
    const storedCheckoutData = localStorage.getItem('checkoutData');
    if (storedCheckoutData) {
      const data = JSON.parse(storedCheckoutData);
      setCheckoutData(data);
      
      // Create PaymentIntent
      apiRequest("POST", "/api/create-payment-intent", {
        amount: data.totalAmount,
        merchantId: data.merchantId,
        customerEmail: data.customerEmail,
        customerName: data.customerName,
        cartItems: data.cartItems,
        deliveryAddress: data.deliveryAddress,
      })
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
        })
        .catch((error) => {
          toast({
            title: "Erreur",
            description: "Impossible de créer le paiement. Veuillez réessayer.",
            variant: "destructive",
          });
          navigate('/');
        });
    } else {
      // No checkout data, redirect to home
      navigate('/');
    }
  }, []);

  const updateCheckoutData = (updates: Partial<CheckoutData>) => {
    const newData = { ...checkoutData, ...updates };
    setCheckoutData(newData);
    localStorage.setItem('checkoutData', JSON.stringify(newData));
  };

  if (!clientSecret || !checkoutData.cartItems.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#2563EB',
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-primary hover:text-primary/80">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à la boutique
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Récapitulatif de commande</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {checkoutData.cartItems.map((item: any) => (
                  <div key={item.productId} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">Quantité: {item.quantity}</p>
                    </div>
                    <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
                
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatPrice(checkoutData.totalAmount)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Information */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Informations de livraison</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="customerName">Nom complet</Label>
                  <Input
                    id="customerName"
                    value={checkoutData.customerName}
                    onChange={(e) => updateCheckoutData({ customerName: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={checkoutData.customerEmail}
                    onChange={(e) => updateCheckoutData({ customerEmail: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="deliveryAddress">Adresse de livraison</Label>
                  <Textarea
                    id="deliveryAddress"
                    value={checkoutData.deliveryAddress}
                    onChange={(e) => updateCheckoutData({ deliveryAddress: e.target.value })}
                    placeholder="Adresse complète de livraison"
                    required
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div>
            {stripePromise ? (
              <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
                <CheckoutForm checkoutData={checkoutData} />
              </Elements>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Paiement non configuré</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    Le système de paiement n'est pas encore configuré. 
                    Veuillez contacter l'administrateur.
                  </p>
                  <Button 
                    onClick={() => navigate('/')} 
                    className="mt-4"
                  >
                    Retour à l'accueil
                  </Button>
                </CardContent>
              </Card>
            )}</div>
        </div>
      </div>
    </div>
  );
}
