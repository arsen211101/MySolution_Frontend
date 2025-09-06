import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product, CreateProductRequest, UpdateProductRequest } from '../../models/product.model';

@Component({
    selector: 'app-product-form',
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './product-form.component.html',
    styleUrl: './product-form.component.css'
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;
  productId: number | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      price: ['', [Validators.required, Validators.min(0)]],
      quantity: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.productId = +params['id'];
        this.loadProduct();
      }
    });
  }

  loadProduct(): void {
    if (this.productId) {
      this.loading = true;
      this.productService.getProduct(this.productId).subscribe({
        next: (product: Product) => {
          this.productForm.patchValue({
            name: product.name,
            description: product.description,
            price: product.price,
            quantity: product.quantity
          });
          this.loading = false;
        },
        error: (error: any) => {
          this.error = 'Failed to load product. Please try again.';
          this.loading = false;
          console.error('Error loading product:', error);
        }
      });
    }
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.loading = true;
      this.error = null;

      const formValue = this.productForm.value;

      if (this.isEditMode && this.productId) {
        const updateRequest: UpdateProductRequest = {
          id: this.productId,
          ...formValue
        };

        this.productService.updateProduct(updateRequest).subscribe({
          next: () => {
            this.router.navigate(['/products']);
          },
          error: (error: any) => {
            this.error = 'Failed to update product. Please try again.';
            this.loading = false;
            console.error('Error updating product:', error);
          }
        });
      } else {
        const createRequest: CreateProductRequest = formValue;

        this.productService.createProduct(createRequest).subscribe({
          next: () => {
            this.router.navigate(['/products']);
          },
          error: (error: any) => {
            this.error = 'Failed to create product. Please try again.';
            this.loading = false;
            console.error('Error creating product:', error);
          }
        });
      }
    }
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }

  getFieldError(fieldName: string): string | null {
    const field = this.productForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['maxlength']) {
        return `${fieldName} is too long`;
      }
      if (field.errors['min']) {
        return `${fieldName} must be greater than or equal to 0`;
      }
    }
    return null;
  }
}