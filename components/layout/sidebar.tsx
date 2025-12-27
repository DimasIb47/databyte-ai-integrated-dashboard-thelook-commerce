import { LayoutDashboard, ShoppingCart, Users, Settings, Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
    return (
        <div className="hidden border-r bg-muted/40 md:block w-64 h-screen fixed left-0 top-0">
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                <LayoutDashboard className="h-6 w-6 mr-2 text-primary" />
                <span className="font-bold text-lg">DataByte</span>
            </div>
            <div className="flex-1">
                <nav className="grid items-start px-2 text-sm font-medium lg:px-4 mt-6">
                    <a
                        href="#"
                        className="flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-primary transition-all hover:text-primary"
                    >
                        <LayoutDashboard className="h-4 w-4" />
                        Control Center
                    </a>
                    <a
                        href="#"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted"
                    >
                        <ShoppingCart className="h-4 w-4" />
                        Orders
                    </a>
                    <a
                        href="#"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted"
                    >
                        <Package className="h-4 w-4" />
                        Products
                    </a>
                    <a
                        href="#"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted"
                    >
                        <Users className="h-4 w-4" />
                        Customers
                    </a>
                    <a
                        href="#"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted block mt-10"
                    >
                        <Settings className="h-4 w-4" />
                        Settings
                    </a>
                </nav>
            </div>
        </div>
    );
}
