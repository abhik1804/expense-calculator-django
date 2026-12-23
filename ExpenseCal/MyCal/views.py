
from datetime import date, timedelta
import calendar

from django.shortcuts import render, redirect, get_object_or_404
from django.db.models import Sum, Max
from django.utils import timezone

from .models import (
    Expense,
    Category,
    Payment_Method,
    Budget,
    Income
)


# ==============================
# 1. DASHBOARD
# ==============================

def index(request):

    today = timezone.localdate()

    # Total Expenses
    total_expenses = Expense.objects.aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Total Income
    total_income = Income.objects.aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Net Savings
    net_savings = total_income - total_expenses

    # Today's Expenses
    today_queryset = Expense.objects.filter(
        expense_date=today
    )

    today_expenses = today_queryset.aggregate(
        total=Sum('amount')
    )['total'] or 0

    today_count = today_queryset.count()

    # Today's Income
    today_income = Income.objects.filter(
        income_date=today
    ).aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Current Month Expenses
    monthly_queryset = Expense.objects.filter(
        expense_date__year=today.year,
        expense_date__month=today.month
    )

    monthly_expenses = monthly_queryset.aggregate(
        total=Sum('amount')
    )['total'] or 0

    monthly_count = monthly_queryset.count()

    # Current Month Income
    monthly_income = Income.objects.filter(
        income_date__year=today.year,
        income_date__month=today.month
    ).aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Monthly Budget
    budget = Budget.objects.filter(
        month=today.month,
        year=today.year
    ).first()

    if budget:

        remaining_budget = budget.total_budget - monthly_expenses

        budget_percentage = min(
            100,
            int((monthly_expenses / budget.total_budget) * 100)
        ) if budget.total_budget > 0 else 0

    else:
        remaining_budget = 0
        budget_percentage = 0

    # Recent Expenses
    recent_expenses = Expense.objects.select_related(
        'category',
        'payment_method'
    ).order_by('-expense_date', '-id')[:5]

    # Recent Income
    recent_income = Income.objects.order_by(
        '-income_date', '-id'
    )[:5]

    # Last 6 Months Expense Chart
    monthly_labels = []
    monthly_values = []

    for i in range(5, -1, -1):

        month = today.month - i
        year = today.year

        while month <= 0:
            month += 12
            year -= 1

        total = Expense.objects.filter(
            expense_date__year=year,
            expense_date__month=month
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0

        monthly_labels.append(calendar.month_abbr[month])
        monthly_values.append(float(total))

    # Dashboard Category-wise Chart
    category_data = monthly_queryset.values(
        'category__category_name'
    ).annotate(
        total=Sum('amount')
    ).order_by('-total')

    category_labels = []
    category_values = []

    for item in category_data:

        category_labels.append(
            item['category__category_name'] or 'Uncategorized'
        )

        category_values.append(float(item['total']))

    # Expense Summary
    highest_category_data = category_data.first()

    highest_category = (
        highest_category_data['category__category_name'] or 'Uncategorized'
        if highest_category_data else 'No data'
    )

    average_daily_spend = (
        monthly_expenses / today.day
        if today.day > 0 else 0
    )

    largest_expense = monthly_queryset.aggregate(
        total=Max('amount')
    )['total'] or 0

    # UPI Percentage
    monthly_payment_total = monthly_queryset.count()

    upi_count = monthly_queryset.filter(
        payment_method__method_name__icontains='upi'
    ).count()

    upi_percentage = (
        round((upi_count / monthly_payment_total) * 100)
        if monthly_payment_total > 0 else 0
    )

    context = {
        'total_expenses': total_expenses,
        'total_income': total_income,
        'net_savings': net_savings,

        'today_expenses': today_expenses,
        'today_income': today_income,
        'today_count': today_count,

        'monthly_expenses': monthly_expenses,
        'monthly_income': monthly_income,
        'monthly_count': monthly_count,

        'remaining_budget': remaining_budget,
        'budget_percentage': budget_percentage,
        'budget_set': budget is not None,

        'recent_expenses': recent_expenses,
        'recent_income': recent_income,

        'monthly_labels': monthly_labels,
        'monthly_values': monthly_values,

        'category_labels': category_labels,
        'category_values': category_values,

        'highest_category': highest_category,
        'average_daily_spend': average_daily_spend,
        'largest_expense': largest_expense,
        'upi_percentage': upi_percentage,

        'current_month_name': calendar.month_name[today.month],
        'current_year': today.year,
    }

    return render(request, 'index.html', context)


# ==============================
# 2. CATEGORY MANAGEMENT
# ==============================

def categories(request):

    if request.method == 'POST':

        category_name = request.POST.get('category_name')
        description = request.POST.get('description', '')

        if category_name:
            Category.objects.create(
                category_name=category_name,
                description=description
            )

        return redirect('categories')

    all_categories = Category.objects.all().order_by('id')

    return render(request, 'categories.html', {
        'categories': all_categories
    })


# ==============================
# 3. ADD EXPENSE
# ==============================

def add_expense(request):

    all_categories = Category.objects.all()
    payment_methods = Payment_Method.objects.all()

    if request.method == 'POST':

        Expense.objects.create(
            expense_name=request.POST.get('expense_name'),
            amount=request.POST.get('amount'),
            category_id=request.POST.get('category'),
            payment_method_id=request.POST.get('payment_method'),
            expense_date=request.POST.get('expense_date'),
            description=request.POST.get('description', '')
        )

        return redirect('manage_expenses')

    return render(request, 'add-expense.html', {
        'categories': all_categories,
        'payment_methods': payment_methods
    })


# ==============================
# 4. MANAGE EXPENSES
# ==============================

def manage_expenses(request):

    expenses = Expense.objects.select_related(
        'category',
        'payment_method'
    ).order_by('-expense_date', '-id')

    expense_count = expenses.count()

    total_amount = expenses.aggregate(
        total=Sum('amount')
    )['total'] or 0

    return render(request, 'manage-expenses.html', {
        'expenses': expenses,
        'expense_count': expense_count,
        'total_amount': total_amount
    })


# ==============================
# 5. EDIT EXPENSE
# ==============================

def edit_expense(request, id):

    expense = get_object_or_404(Expense, id=id)

    all_categories = Category.objects.all()
    payment_methods = Payment_Method.objects.all()

    if request.method == 'POST':

        expense.expense_name = request.POST.get('expense_name')
        expense.amount = request.POST.get('amount')
        expense.category_id = request.POST.get('category')
        expense.payment_method_id = request.POST.get('payment_method')
        expense.expense_date = request.POST.get('expense_date')
        expense.description = request.POST.get('description', '')

        expense.save()

        return redirect('manage_expenses')

    return render(request, 'edit-expense.html', {
        'expense': expense,
        'categories': all_categories,
        'payment_methods': payment_methods
    })


# ==============================
# 6. DELETE EXPENSE
# ==============================

def delete_expense(request, id):

    expense = get_object_or_404(Expense, id=id)

    if request.method == 'POST':
        expense.delete()

    return redirect('manage_expenses')


# ==============================
# 7. ADD INCOME
# ==============================

def add_income(request):

    if request.method == 'POST':

        Income.objects.create(
            income_name=request.POST.get('income_name'),
            amount=request.POST.get('amount'),
            income_source=request.POST.get('income_source'),
            income_date=request.POST.get('income_date'),
            description=request.POST.get('description', '')
        )

        return redirect('manage_income')

    return render(request, 'add-income.html')


# ==============================
# 8. MANAGE INCOME
# ==============================

def manage_income(request):

    incomes = Income.objects.all().order_by(
        '-income_date', '-id'
    )

    income_count = incomes.count()

    total_amount = incomes.aggregate(
        total=Sum('amount')
    )['total'] or 0

    return render(request, 'manage-income.html', {
        'incomes': incomes,
        'income_count': income_count,
        'total_amount': total_amount
    })


# ==============================
# 9. EDIT INCOME
# ==============================

def edit_income(request, id):

    income = get_object_or_404(Income, id=id)

    if request.method == 'POST':

        income.income_name = request.POST.get('income_name')
        income.amount = request.POST.get('amount')
        income.income_source = request.POST.get('income_source')
        income.income_date = request.POST.get('income_date')
        income.description = request.POST.get('description', '')

        income.save()

        return redirect('manage_income')

    return render(request, 'edit-income.html', {
        'income': income
    })


# ==============================
# 10. DELETE INCOME
# ==============================

def delete_income(request, id):

    income = get_object_or_404(Income, id=id)

    if request.method == 'POST':
        income.delete()

    return redirect('manage_income')


# ==============================
# 11. EXPENSE REPORTS
# ==============================

def reports(request):

    today = timezone.localdate()

    # Date Range Filter
    try:
        start_date = date.fromisoformat(
            request.GET.get('from_date', '')
        )
    except (ValueError, TypeError):
        start_date = today.replace(day=1)

    try:
        end_date = date.fromisoformat(
            request.GET.get('to_date', '')
        )
    except (ValueError, TypeError):
        end_date = today

    # Prevent Invalid Date Range
    if start_date > end_date:
        start_date, end_date = end_date, start_date

    # All Database Expenses
    all_expenses = Expense.objects.all()

    total_expenses = all_expenses.aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Selected Date Range Expenses
    filtered_expenses = all_expenses.filter(
        expense_date__range=(start_date, end_date)
    )

    period_total = filtered_expenses.aggregate(
        total=Sum('amount')
    )['total'] or 0

    # Daily Average
    total_days = (end_date - start_date).days + 1

    daily_average = (
        period_total / total_days
        if total_days > 0 else 0
    )

    # Categories Used
    categories_used = filtered_expenses.filter(
        category__isnull=False
    ).values(
        'category'
    ).distinct().count()

    # Daily Expense Report
    daily_data = filtered_expenses.values(
        'expense_date'
    ).annotate(
        total=Sum('amount')
    ).order_by('expense_date')

    daily_dict = {
        item['expense_date']: float(item['total'])
        for item in daily_data
    }

    daily_labels = []
    daily_values = []

    current_date = start_date

    while current_date <= end_date:

        daily_labels.append(
            current_date.strftime('%d %b')
        )

        daily_values.append(
            daily_dict.get(current_date, 0)
        )

        current_date += timedelta(days=1)

    # Category-wise Expense Report
    category_data = filtered_expenses.values(
        'category__category_name'
    ).annotate(
        total=Sum('amount')
    ).order_by('-total')

    category_labels = []
    category_values = []

    for item in category_data:

        category_labels.append(
            item['category__category_name'] or 'Uncategorized'
        )

        category_values.append(float(item['total']))

    # Monthly Report - Last 6 Months
    monthly_reports = []

    current_month = today.month
    current_year = today.year

    for i in range(5, -1, -1):

        month = current_month - i
        year = current_year

        while month <= 0:
            month += 12
            year -= 1

        # Previous Month
        previous_month = month - 1
        previous_year = year

        if previous_month == 0:
            previous_month = 12
            previous_year -= 1

        monthly_queryset = all_expenses.filter(
            expense_date__year=year,
            expense_date__month=month
        )

        monthly_total = monthly_queryset.aggregate(
            total=Sum('amount')
        )['total'] or 0

        monthly_count = monthly_queryset.count()

        previous_total = all_expenses.filter(
            expense_date__year=previous_year,
            expense_date__month=previous_month
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0

        if previous_total > 0:

            change = round(
                ((monthly_total - previous_total) / previous_total) * 100,
                1
            )

        else:
            change = None

        monthly_reports.append({
            'month_name': calendar.month_name[month],
            'year': year,
            'transactions': monthly_count,
            'total': monthly_total,
            'change': change,
        })

    # Context
    context = {
        'total_expenses': total_expenses,
        'period_total': period_total,
        'daily_average': daily_average,
        'categories_used': categories_used,

        'daily_labels': daily_labels,
        'daily_values': daily_values,

        'category_labels': category_labels,
        'category_values': category_values,

        'monthly_reports': monthly_reports,

        'from_date': start_date.isoformat(),
        'to_date': end_date.isoformat(),
    }

    return render(request, 'reports.html', context)


# ==============================
# 12. MENU
# ==============================

def menu(request):

    return render(request, 'menu.html')
