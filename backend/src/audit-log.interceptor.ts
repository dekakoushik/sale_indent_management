import { NestInterceptor, ExecutionContext, CallHandler, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from './prisma.service';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, ip, user } = request;

    // Track state changing actions
    const isStateChanging = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method);
    if (!isStateChanging) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async (response) => {
        try {
          const username = user?.agentId || 'ANONYMOUS';
          const userId = user?.id || null;
          
          let action = `${method} ${url}`;
          if (url.includes('/auth/login')) action = 'Login';
          else if (url.includes('/auth/logout')) action = 'Logout';
          else if (url.includes('/auth/reset-password')) action = 'Password Reset';
          else if (url.includes('/indents') && method === 'POST') action = 'Indent Created';
          else if (url.includes('/indents') && method === 'PUT') action = 'Indent Edited';
          else if (url.includes('/indents') && method === 'DELETE') action = 'Indent Deleted';
          else if (url.includes('/indents') && url.includes('/approve')) action = 'Approval';
          else if (url.includes('/indents') && url.includes('/reject')) action = 'Rejection';

          await this.prisma.auditLog.create({
            data: {
              userId,
              username,
              action,
              ipAddress: ip || '127.0.0.1',
              newValue: JSON.stringify(body),
              oldValue: null,
            },
          });
        } catch (e) {
          console.error('Audit logger failed:', e);
        }
      }),
    );
  }
}
