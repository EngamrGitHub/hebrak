import { AlertService } from './../../Shared/Services/AlertService';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

// In-Memory Mock Store for Offline Mode Persistence
const mockCategoriesStore = [
  { id: 1, name: 'Custom T-Shirts', nameAr: 'تيشيرتات مخصصة', originalUrl: 'assets/images/Logos/2_210X80-noBG.png', createdDate: new Date().toISOString() },
  { id: 2, name: 'Hoodies & Sweatshirts', nameAr: 'هوديز وسويت شيرت', originalUrl: 'assets/images/Logos/2_210X80-noBG.png', createdDate: new Date().toISOString() },
  { id: 3, name: 'Caps & Embroidered Hats', nameAr: 'كابات وقبعات تطريز', originalUrl: 'assets/images/Logos/2_210X80-noBG.png', createdDate: new Date().toISOString() },
  { id: 4, name: 'Bags & Accessories', nameAr: 'حقائب وإكسسوارات', originalUrl: 'assets/images/Logos/2_210X80-noBG.png', createdDate: new Date().toISOString() }
];

const mockColorOptionsStore = [
  { id: 1, name: 'Black', nameAr: 'أسود', hexCode: '#000000' },
  { id: 2, name: 'White', nameAr: 'أبيض', hexCode: '#FFFFFF' },
  { id: 3, name: 'Navy Blue', nameAr: 'كحلي', hexCode: '#0f172a' },
  { id: 4, name: 'Royal Red', nameAr: 'أحمر ملكي', hexCode: '#dc2626' }
];

const mockSizeOptionsStore = [
  { id: 1, name: 'S', nameAr: 'صغير' },
  { id: 2, name: 'M', nameAr: 'متوسط' },
  { id: 3, name: 'L', nameAr: 'كبير' },
  { id: 4, name: 'XL', nameAr: 'كبير جداً' }
];

const mockProductsStore = [
  { id: 1, name: 'Hebrak Classic Heavy Cotton Tee', nameAr: 'تيشيرت هبراك قطن ثقيل', categoryName: 'Custom T-Shirts', categoryNameAr: 'تيشيرتات مخصصة', createdDate: new Date().toISOString() },
  { id: 2, name: 'Hebrak Premium Fleece Hoodie', nameAr: 'هوديج هبراك فليس فاخر', categoryName: 'Hoodies & Sweatshirts', categoryNameAr: 'هوديز وسويت شيرت', createdDate: new Date().toISOString() }
];

const mockOrdersStore: any[] = [
  {
    id: 1001,
    customerId: 'CUST-001',
    customerName: 'أحمد محمود العبد',
    phone: '01012345678',
    governorate: 'القاهرة',
    city: 'مدينة نصر',
    address: 'شارع عباس العقاد - عمارة 15 - الطابق 4',
    totalAmount: 1750,
    status: 'جاري الطباعة والتجهيز',
    notes: 'طباعة طبة صدر كبيرة مع لوجو ضهر صغير',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    orderItems: [
      { garmentStyle: 'تيشيرت نصف كم سادة', color: 'أبيض', size: 'M', quantity: 5, price: 350 }
    ]
  },
  {
    id: 1002,
    customerId: 'CUST-002',
    customerName: 'مريم مصطفى خالد',
    phone: '01298765432',
    governorate: 'الإسكندرية',
    city: 'سموحة',
    address: 'شارع فوزي معاذ - برج السلام',
    totalAmount: 2250,
    status: 'تم الشحن مع مندوب التوصيل',
    notes: 'تأكيد التوصيل بعد الساعة 4 عصراً',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    orderItems: [
      { garmentStyle: 'هوديج فليس سادة', color: 'أسود', size: 'XL', quantity: 3, price: 750 }
    ]
  }
];

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {

    constructor(private AlertService: AlertService, private injector: Injector,){}

    intercept( req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

      return next.handle(req).pipe(
        catchError((error: HttpErrorResponse) => {
          const translateService = this.injector.get(TranslateService);
          this.AlertService.HideSpinner();

          // Handle Backend Offline (status 0) with automatic mock data fallback
          if (error.status === 0) {
            console.warn(`[API Offline] Backend on ${req.url} is unreachable. Executing in-memory mock handler.`);
            
            const mockBody = this.getMockResponse(req.url, req.method, req.body);
            if (mockBody !== null) {
              return of(new HttpResponse({ status: 200, body: mockBody }));
            }

            this.AlertService.ShowSweetAlert('warning', translateService.instant('warning'), translateService.instant('networkError'));
          }
          // Unauthorized
          else if (error.status === 401) {
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('unauthorizedError'));
          }
          // ======== Forbidden =======
          else if (error.status === 403) {
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('forbiddenError'));
          }
          // =========== Validation Errors ============
          else if (error.status === 400) {
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('validationErrors'));
          }
          else if (error.status === 404) {
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), translateService.instant('notFoundError'));
          }
          // ============= Server Errors ===========
          else if (error.status >= 500) {
            this.AlertService.ShowSweetAlert('error', translateService.instant('error'), 'Server error occurred.');
          }
          return throwError(() => error);
        })
      );
    }

    private getMockResponse(url: string, method: string, body?: any): any {
      const lowerUrl = url.toLowerCase();

      // Check unique validation endpoints
      if (lowerUrl.includes('isnameunique') || lowerUrl.includes('isnamearunique')) {
        return { success: true, data: true, message: 'Valid' };
      }

      // Handle Add (POST)
      if (method === 'POST') {
        let name = 'New Item';
        let nameAr = 'عنصر جديد';

        if (body instanceof FormData) {
          name = (body.get('name') as string) || name;
          nameAr = (body.get('nameAr') as string) || nameAr;
        } else if (body && typeof body === 'object') {
          name = body.name || name;
          nameAr = body.nameAr || nameAr;
        }

        if (lowerUrl.includes('category')) {
          const newItem = {
            id: mockCategoriesStore.length + 1,
            name: name,
            nameAr: nameAr,
            originalUrl: 'assets/images/Logos/2_210X80-noBG.png',
            createdDate: new Date().toISOString()
          };
          mockCategoriesStore.unshift(newItem);
          return { success: true, data: newItem, message: 'Category added successfully' };
        }

        if (lowerUrl.includes('coloroption')) {
          const newItem = {
            id: mockColorOptionsStore.length + 1,
            name: name,
            nameAr: nameAr,
            hexCode: '#4f46e5'
          };
          mockColorOptionsStore.unshift(newItem);
          return { success: true, data: newItem, message: 'Color Option added successfully' };
        }

        if (lowerUrl.includes('sizeoption')) {
          const newItem = {
            id: mockSizeOptionsStore.length + 1,
            name: name,
            nameAr: nameAr
          };
          mockSizeOptionsStore.unshift(newItem);
          return { success: true, data: newItem, message: 'Size Option added successfully' };
        }

        if (lowerUrl.includes('product')) {
          const newItem = {
            id: mockProductsStore.length + 1,
            name: name,
            nameAr: nameAr,
            categoryName: 'General',
            categoryNameAr: 'عام',
            createdDate: new Date().toISOString()
          };
          mockProductsStore.unshift(newItem);
          return { success: true, data: newItem, message: 'Product added successfully' };
        }

        if (lowerUrl.includes('order')) {
          const newOrder = {
            id: 1000 + mockOrdersStore.length + 1,
            customerId: body?.customerId || 'GUEST-' + Date.now(),
            customerName: body?.customerName || 'عميل هبراك',
            phone: body?.phone || '01000000000',
            governorate: body?.governorate || 'القاهرة',
            city: body?.city || 'القاهرة',
            address: body?.address || 'عنوان التوصيل',
            totalAmount: body?.totalAmount || 350,
            status: 'جديد - قيد المراجعة',
            notes: body?.notes || 'طلب مخصص من الاستوديو',
            createdAt: new Date().toISOString(),
            orderItems: body?.orderItems || []
          };
          mockOrdersStore.unshift(newOrder);
          return { success: true, data: newOrder, message: 'Order created successfully' };
        }

        return { success: true, data: true, message: 'Added successfully' };
      }

      // Dropdown endpoints
      if (lowerUrl.includes('dropdown')) {
        if (lowerUrl.includes('category')) {
          return { success: true, data: mockCategoriesStore.map(c => ({ id: c.id, name: c.name, nameAr: c.nameAr })) };
        }
        if (lowerUrl.includes('product')) {
          return { success: true, data: mockProductsStore.map(p => ({ id: p.id, name: p.name, nameAr: p.nameAr })) };
        }
        return { success: true, data: [{ id: 1, name: 'Sample Item', nameAr: 'عنصر تجريبي' }] };
      }

      // Paged list endpoints (GET)
      if (lowerUrl.includes('category')) {
        return {
          success: true,
          data: {
            items: mockCategoriesStore,
            currentPage: 1, totalPages: 1, pageSize: 10, totalCount: mockCategoriesStore.length, hasNext: false, hasPrevious: false
          },
          message: 'Success'
        };
      }

      if (lowerUrl.includes('coloroption')) {
        return {
          success: true,
          data: {
            items: mockColorOptionsStore,
            currentPage: 1, totalPages: 1, pageSize: 10, totalCount: mockColorOptionsStore.length, hasNext: false, hasPrevious: false
          },
          message: 'Success'
        };
      }

      if (lowerUrl.includes('sizeoption')) {
        return {
          success: true,
          data: {
            items: mockSizeOptionsStore,
            currentPage: 1, totalPages: 1, pageSize: 10, totalCount: mockSizeOptionsStore.length, hasNext: false, hasPrevious: false
          },
          message: 'Success'
        };
      }

      if (lowerUrl.includes('product')) {
        return {
          success: true,
          data: {
            items: mockProductsStore,
            currentPage: 1, totalPages: 1, pageSize: 10, totalCount: mockProductsStore.length, hasNext: false, hasPrevious: false
          },
          message: 'Success'
        };
      }

      if (lowerUrl.includes('order')) {
        return {
          success: true,
          data: {
            items: mockOrdersStore,
            currentPage: 1, totalPages: 1, pageSize: 10, totalCount: mockOrdersStore.length, hasNext: false, hasPrevious: false
          },
          message: 'Success'
        };
      }

      // Generic fallback for any other get list
      return {
        success: true,
        data: {
          items: [
            { id: 1, name: 'Sample Item 1', nameAr: 'عنصر تجريبي 1', createdDate: new Date().toISOString() },
            { id: 2, name: 'Sample Item 2', nameAr: 'عنصر تجريبي 2', createdDate: new Date().toISOString() }
          ],
          currentPage: 1, totalPages: 1, pageSize: 10, totalCount: 2, hasNext: false, hasPrevious: false
        },
        message: 'Success'
      };
    }
}