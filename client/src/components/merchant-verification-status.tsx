import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

interface MerchantVerificationStatusProps {
  status: "pending" | "approved" | "rejected";
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

export function MerchantVerificationStatus({ 
  status, 
  showIcon = true, 
  size = "md" 
}: MerchantVerificationStatusProps) {
  const configs = {
    pending: {
      label: "En attente",
      icon: Clock,
      className: "bg-yellow-100 text-yellow-800 border-yellow-200"
    },
    approved: {
      label: "Approuvé",
      icon: CheckCircle,
      className: "bg-green-100 text-green-800 border-green-200"
    },
    rejected: {
      label: "Rejeté",
      icon: XCircle,
      className: "bg-red-100 text-red-800 border-red-200"
    }
  };

  const config = configs[status];
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1", 
    lg: "text-base px-4 py-2"
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  };

  return (
    <Badge 
      variant="outline"
      className={`${config.className} ${sizeClasses[size]} font-medium flex items-center gap-1`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {config.label}
    </Badge>
  );
}