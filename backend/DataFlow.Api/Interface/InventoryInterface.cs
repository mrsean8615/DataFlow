using DataFlow.Api.Entities;

namespace DataFlow.Api.Interfaces;



public interface IInventoryLogic
{
    Task<List<GetInventoryOutput>> GetInventory();
    Task<BaseOutputEntity> AddInventoryItem(AddInventoryItemInput input);
    Task<GetInventoryOutput> GetInventoryDetails(GetInventoryDetailsInput input);
    Task<BaseOutputEntity> UpdateInventoryItem(UpdateInventoryInput input);
}

public interface IInventoryRepository
{
    Task<List<GetInventoryOutput>> GetInventory();
    Task<BaseOutputEntity> AddInventoryItem(AddInventoryItemInput input);
    Task<GetInventoryOutput> GetInventoryDetails(GetInventoryDetailsInput input);
    Task<BaseOutputEntity> UpdateInventoryItem(UpdateInventoryInput input);
}