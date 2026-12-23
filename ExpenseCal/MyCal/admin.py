
from django.contrib import admin
from .models import (
    Category,
    Expense,
    Payment_Method,
    Budget,
    Expense_Limit,
    Income
)


admin.site.register(Category)
admin.site.register(Expense)
admin.site.register(Payment_Method)
admin.site.register(Budget)
admin.site.register(Expense_Limit)
admin.site.register(Income)
