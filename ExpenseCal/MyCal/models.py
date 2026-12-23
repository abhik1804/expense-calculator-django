
from django.db import models


class Category(models.Model):
    category_name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.category_name


class Payment_Method(models.Model):
    method_name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.method_name


class Expense(models.Model):
    expense_name = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=10, decimal_places=2)

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        null=True,
        blank=True
    )

    payment_method = models.ForeignKey(
        Payment_Method,
        on_delete=models.PROTECT,
        null=True,
        blank=True
    )

    expense_date = models.DateField()
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.expense_name

    class Meta:
        ordering = ['-expense_date', 'id']


class Budget(models.Model):
    month = models.PositiveSmallIntegerField()
    year = models.PositiveSmallIntegerField()
    total_budget = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['month', 'year'],
                name='unique_monthly_budget'
            )
        ]

    def __str__(self):
        return f"{self.month}/{self.year}"


class Expense_Limit(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE
    )
    month = models.PositiveSmallIntegerField()
    year = models.PositiveSmallIntegerField()
    monthly_limit = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['category', 'month', 'year'],
                name='unique_category_monthly_limit'
            )
        ]

    def __str__(self):
        return f"{self.category} - {self.month}/{self.year}"


# NEW INCOME MODEL

class Income(models.Model):
    income_name = models.CharField(max_length=100)

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    income_source = models.CharField(max_length=100)

    income_date = models.DateField()

    description = models.TextField(
        blank=True,
        null=True
    )

    def __str__(self):
        return self.income_name

    class Meta:
        ordering = ['-income_date', 'id']
