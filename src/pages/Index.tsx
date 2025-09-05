import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { Plus, Package, TrendingUp, TrendingDown, AlertTriangle, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProductTable } from '@/components/inventory/ProductTable';
import { ProductForm } from '@/components/inventory/ProductForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/useAuth";

// Sample data for demonstration
const sampleProducts = [
  {
    id: '1',
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 99.99,
    quantity: 25,
    sku: 'WH-001',
    status: 'In Stock'
  },
  {
    id: '2',
    name: 'Coffee Mug',
    category: 'Kitchenware',
    price: 12.99,
    quantity: 5,
    sku: 'CM-002',
    status: 'Low Stock'
  },
  {
    id: '3',
    name: 'Desk Lamp',
    category: 'Furniture',
    price: 45.99,
    quantity: 0,
    sku: 'DL-003',
    status: 'Out of Stock'
  },
  {
    id: '4',
    name: 'Notebook Set',
    category: 'Stationery',
    price: 8.99,
    quantity: 150,
    sku: 'NB-004',
    status: 'In Stock'
  }
];

const Index = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState(sampleProducts);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-primary animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Calculate metrics
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, product) => sum + (product.price * product.quantity), 0);
  const lowStockItems = products.filter(p => p.quantity > 0 && p.quantity <= 10).length;
  const outOfStockItems = products.filter(p => p.quantity === 0).length;

  const handleAddProduct = (productData) => {
    const newProduct = {
      id: Date.now().toString(),
      ...productData,
      status: productData.quantity === 0 ? 'Out of Stock' : 
              productData.quantity <= 10 ? 'Low Stock' : 'In Stock'
    };
    setProducts([...products, newProduct]);
    setIsAddDialogOpen(false);
    toast({
      title: "Product Added",
      description: `${productData.name} has been added to inventory.`,
    });
  };

  const handleUpdateProduct = (productData) => {
    const updatedProducts = products.map(p => 
      p.id === editingProduct.id 
        ? { 
            ...productData, 
            id: editingProduct.id,
            status: productData.quantity === 0 ? 'Out of Stock' : 
                    productData.quantity <= 10 ? 'Low Stock' : 'In Stock'
          }
        : p
    );
    setProducts(updatedProducts);
    setEditingProduct(null);
    toast({
      title: "Product Updated",
      description: `${productData.name} has been updated.`,
    });
  };

  const handleDeleteProduct = (productId) => {
    const product = products.find(p => p.id === productId);
    setProducts(products.filter(p => p.id !== productId));
    toast({
      title: "Product Deleted",
      description: `${product?.name} has been removed from inventory.`,
      variant: "destructive",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="animate-fade-in">
            <h1 className="text-4xl font-bold text-foreground">Inventory Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your product inventory efficiently</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              {user.email}
            </div>
            <Button 
              variant="outline"
              onClick={handleSignOut}
              className="shadow-sm hover:shadow-md transition-all duration-300"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gradient-primary text-primary-foreground hover:opacity-90 transition-opacity">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                </DialogHeader>
                <ProductForm onSubmit={handleAddProduct} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
          <Card className="inventory-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Products</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalProducts}</div>
              <p className="text-xs text-muted-foreground">Active inventory items</p>
            </CardContent>
          </Card>

          <Card className="inventory-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">${totalValue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Inventory value</p>
            </CardContent>
          </Card>

          <Card className="inventory-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock</CardTitle>
              <TrendingDown className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">{lowStockItems}</div>
              <p className="text-xs text-muted-foreground">Items need restocking</p>
            </CardContent>
          </Card>

          <Card className="inventory-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Out of Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{outOfStockItems}</div>
              <p className="text-xs text-muted-foreground">Items unavailable</p>
            </CardContent>
          </Card>
        </div>

        {/* Product Table */}
        <Card className="inventory-card animate-fade-in">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Product Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <ProductTable
              products={products}
              onEdit={setEditingProduct}
              onDelete={handleDeleteProduct}
            />
          </CardContent>
        </Card>

        {/* Edit Product Dialog */}
        <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <ProductForm
              product={editingProduct}
              onSubmit={handleUpdateProduct}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Index;