
from django.urls import path
from . import views

urlpatterns = [

    # Dashboard
    path('', views.index, name='index'),

    # Category
    path('categories/', views.categories, name='categories'),

    # Expense
    path('add-expense/', views.add_expense, name='add_expense'),
    path('manage-expenses/', views.manage_expenses, name='manage_expenses'),
    path('edit-expense/<int:id>/', views.edit_expense, name='edit_expense'),
    path('delete-expense/<int:id>/', views.delete_expense, name='delete_expense'),

    # Income
    path('add-income/', views.add_income, name='add_income'),
    path('manage-income/', views.manage_income, name='manage_income'),
    path('edit-income/<int:id>/', views.edit_income, name='edit_income'),
    path('delete-income/<int:id>/', views.delete_income, name='delete_income'),

    # Reports
    path('reports/', views.reports, name='reports'),

    # Menu
    path('menu/', views.menu, name='menu'),
]
